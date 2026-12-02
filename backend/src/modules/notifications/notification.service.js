import { v4 as uuidv4 } from 'uuid';
import { Notification } from './notification.model.js';
import { User } from '../users/user.model.js';
import { EmailOutbox } from '../../models/emailOutbox.model.js';
import { enqueueEmailJob } from '../../queues/email.queue.js';
import { emitNotificationToUser } from '../../sockets/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { getPaginationParams, createPaginationResponse } from '../../utils/pagination.js';
import { config } from '../../config/index.js';
import { logger } from '../../config/logger.js';

class NotificationService {
  /**
   * Create a persistent in-app notification, emit it over Socket.IO,
   * and optionally dispatch an async Brevo email via EmailOutbox + BullMQ.
   */
  async createAndEmit({
    recipientId,
    organizationId,
    type,
    title,
    message,
    metadata = {},
    sendEmail = false,
    badgeText = '',
    actionPath = '/notifications',
  }) {
    if (!recipientId || !organizationId) return null;

    try {
      const notification = await Notification.create({
        recipientId,
        organizationId,
        type,
        title,
        message,
        metadata,
      });

      emitNotificationToUser(organizationId, recipientId, notification.toObject());

      if (sendEmail) {
        await this.queueNotificationEmail({
          recipientId,
          organizationId,
          title,
          message,
          badgeText: badgeText || type.replace(/_/g, ' '),
          actionPath,
        });
      }

      return notification;
    } catch (error) {
      logger.error(`Failed to create/emit notification [${type}]: ${error.message}`);
      return null;
    }
  }

  /**
   * Queue a workspace notification email via EmailOutbox + BullMQ.
   */
  async queueNotificationEmail({
    recipientId,
    organizationId,
    title,
    message,
    badgeText = 'UPDATE',
    actionPath = '/dashboard',
  }) {
    try {
      const user = await User.findById(recipientId).select('name email').lean();
      if (!user?.email) return null;

      const outboxEvent = await EmailOutbox.create({
        eventId: uuidv4(),
        organizationId: organizationId || null,
        eventType: 'GENERIC_NOTIFICATION',
        recipientEmail: user.email,
        recipientName: user.name || '',
        subject: `[WorkFlowX] ${title}`,
        payload: {
          title,
          message,
          badgeText,
          actionUrl: `${config.CLIENT_URL}${actionPath}`,
        },
        status: 'QUEUED',
      });

      await enqueueEmailJob(outboxEvent);
      return outboxEvent;
    } catch (error) {
      logger.error(`Failed to queue notification email for ${recipientId}: ${error.message}`);
      return null;
    }
  }

  /**
   * List notifications for the authenticated user within the organization.
   */
  async listNotifications(organizationId, recipientId, query) {
    const { page, limit, skip, sort } = getPaginationParams(query);
    const filter = { organizationId, recipientId };

    if (query.isRead === 'true') filter.isRead = true;
    if (query.isRead === 'false') filter.isRead = false;

    const [notifications, totalDocs] = await Promise.all([
      Notification.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(filter),
    ]);

    return {
      notifications,
      pagination: createPaginationResponse(totalDocs, page, limit),
    };
  }

  /**
   * Get unread notification count for the user in the active organization.
   */
  async getUnreadCount(organizationId, recipientId) {
    const unreadCount = await Notification.countDocuments({
      organizationId,
      recipientId,
      isRead: false,
    });

    return { unreadCount };
  }

  /**
   * Mark a single notification as read (verified ownership).
   */
  async markAsRead(organizationId, recipientId, notificationId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, organizationId, recipientId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      throw ApiError.notFound('Notification not found.');
    }

    return notification;
  }

  /**
   * Mark all unread notifications for the user in the organization as read.
   */
  async markAllAsRead(organizationId, recipientId) {
    const result = await Notification.updateMany(
      { organizationId, recipientId, isRead: false },
      { isRead: true, readAt: new Date() }
    );

    return { modifiedCount: result.modifiedCount };
  }

  /**
   * Delete a notification (verified ownership).
   */
  async deleteNotification(organizationId, recipientId, notificationId) {
    const result = await Notification.deleteOne({
      _id: notificationId,
      organizationId,
      recipientId,
    });

    if (result.deletedCount === 0) {
      throw ApiError.notFound('Notification not found.');
    }

    return { message: 'Notification deleted successfully.' };
  }
}

export const notificationService = new NotificationService();

