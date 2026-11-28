export const lowStockQuery = {
  $expr: {
    $and: [
      { $gt: ['$onHand', 0] },
      {
        $or: [
          {
            $and: [
              { $ne: [{ $ifNull: ['$minPack', null] }, null] },
              { $lte: ['$onHand', { $multiply: ['$minPack', { $max: [{ $ifNull: ['$unitsPerPack', 1] }, 1] }] }] }
            ]
          },
          {
            $and: [
              { $eq: [{ $ifNull: ['$minPack', null] }, null] },
              { $ne: [{ $ifNull: ['$minStock', null] }, null] },
              { $lte: ['$onHand', '$minStock'] }
            ]
          }
        ]
      }
    ]
  }
}

export function lowStockMessage(item: any): string {
  return `${item.name} is running low. Current stock: ${item.onHand}${item.minPack != null ? `, Min Pack: ${item.minPack}` : `, Minimum: ${item.minStock}`}`
}

export function lowStockMetadata(item: any): any {
  return { itemName: item.name, currentStock: item.onHand, minPack: item.minPack, minStock: item.minStock }
}
