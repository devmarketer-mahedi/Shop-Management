import React, { forwardRef } from 'react';

const Receipt = forwardRef(({ saleData }, ref) => {
  if (!saleData) return null;

  return (
    <div ref={ref} className="hidden print:block p-8 bg-white text-black w-full max-w-[80mm] mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold uppercase tracking-wider">DEV Shop Management</h1>
        <p className="text-xs text-gray-600 mt-1">Professional POS System</p>
        <div className="border-b-2 border-dashed border-gray-300 my-3"></div>
        <p className="text-xs text-gray-500">{new Date(saleData.date).toLocaleString()}</p>
        {saleData.customer_name && (
          <p className="text-xs text-gray-500 mt-1">Customer: {saleData.customer_name}</p>
        )}
      </div>

      {/* Items */}
      <div className="mb-6">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-gray-300">
              <th className="text-left py-1">Item</th>
              <th className="text-center py-1">Qty</th>
              <th className="text-right py-1">Price</th>
              <th className="text-right py-1">Total</th>
            </tr>
          </thead>
          <tbody>
            {saleData.items.map((item, index) => (
              <tr key={index} className="border-b border-dashed border-gray-200">
                <td className="py-2">{item.name}</td>
                <td className="text-center py-2">{item.qty}</td>
                <td className="text-right py-2">{item.price}</td>
                <td className="text-right py-2">{(item.price * item.qty).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="space-y-1 text-xs mb-6">
        <div className="flex justify-between font-bold">
          <span>Total</span>
          <span>${saleData.total_amount}</span>
        </div>
        <div className="flex justify-between">
          <span>Paid</span>
          <span>${saleData.paid_amount}</span>
        </div>
        {saleData.due_amount > 0 && (
          <div className="flex justify-between text-rose-600 font-bold">
            <span>Due</span>
            <span>${saleData.due_amount}</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-gray-500">
        <p>Thank you for your purchase!</p>
        <p className="mt-1">Please visit again.</p>
      </div>
    </div>
  );
});

Receipt.displayName = 'Receipt';

export default Receipt;
