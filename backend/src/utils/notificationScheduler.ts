import { HospitalNotification as Notification } from '../modules/models/dental_Notification'
import { InventoryItem } from '../modules/models/InventoryItem'
import { lowStockQuery, lowStockMessage, lowStockMetadata } from './lowStockQuery'

const ONE_HOUR_MS = 60 * 60 * 1000

async function runNotificationJob() {
  console.log('Running notification scheduler...')

  try {
    // 1. Low Stock Notifications
    const lowStockItems = await InventoryItem.find(lowStockQuery).limit(50)

    for (const item of lowStockItems) {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
      const existing = await Notification.findOne({
        type: 'low_stock',
        'metadata.itemName': item.name,
        createdAt: { $gte: yesterday },
      })

      if (!existing) {
        await Notification.create({
          type: 'low_stock',
          title: 'Low Stock Alert',
          message: lowStockMessage(item),
          severity: item.onHand === 0 ? 'critical' : 'warning',
          metadata: lowStockMetadata(item),
        })
      }
    }

    // 2. Expiring Soon Notifications
    const sixMonthsFromNow = new Date()
    sixMonthsFromNow.setDate(sixMonthsFromNow.getDate() + 180)

    const expiringItems = await InventoryItem.find({
      earliestExpiry: {
        $lte: sixMonthsFromNow.toISOString().split('T')[0],
        $gte: new Date().toISOString().split('T')[0],
      },
    }).limit(50)

    for (const item of expiringItems) {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
      const existing = await Notification.findOne({
        type: 'expiring_soon',
        'metadata.itemName': item.name,
        createdAt: { $gte: yesterday },
      })

      if (!existing && item.earliestExpiry) {
        const daysUntilExpiry = Math.ceil((new Date(item.earliestExpiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        await Notification.create({
          type: 'expiring_soon',
          title: 'Expiring Soon',
          message: `${item.name} expires in ${daysUntilExpiry} days (${item.earliestExpiry})`,
          severity: daysUntilExpiry <= 7 ? 'critical' : 'warning',
          metadata: { itemName: item.name, expiryDate: item.earliestExpiry, daysUntilExpiry },
        })
      }
    }

    // 3. Daily Closing Balance Reminder (after 10 PM)
    const now = new Date()
    if (now.getHours() >= 22) {
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
      const existing = await Notification.findOne({
        type: 'closing_balance',
        createdAt: { $gte: todayStart },
      })

      if (!existing) {
        await Notification.create({
          type: 'closing_balance',
          title: 'Daily Closing Reminder',
          message: 'Don\'t forget to review today\'s closing balance sheet and reconcile accounts.',
          severity: 'info',
          metadata: { date: now.toISOString().split('T')[0] },
        })
      }
    }

    // 4. Clean up old notifications (older than 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    await Notification.deleteMany({ createdAt: { $lt: thirtyDaysAgo } })

    console.log('Notification scheduler completed successfully')
  } catch (error) {
    console.error('Error in notification scheduler:', error)
  }
}

// Run notification checks every hour
export function startNotificationScheduler() {
  void runNotificationJob()

  setInterval(() => {
    void runNotificationJob()
  }, ONE_HOUR_MS)

  console.log('Notification scheduler started - running every hour')
}
