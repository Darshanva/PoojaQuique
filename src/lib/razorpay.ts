export async function startRazorpayCheckout(opts: { amount: number; name: string; email?: string; phone?: string; description?: string; bookingId?: string }) {
  const res = await fetch('/api/payments/razorpay/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: opts.amount, currency: 'INR', receipt: opts.bookingId || `pq_${Date.now()}`, notes: { bookingId: opts.bookingId || '' } }) })
  const data = await res.json() as { success?: boolean; order?: { id: string; amount: number; currency: string }; keyId?: string; error?: string }
  if (!res.ok || !data.success || !data.order || !data.keyId) throw new Error(data.error || 'Payment unavailable')

  await new Promise<void>((resolve, reject) => {
    if (!(window as unknown as { Razorpay?: unknown }).Razorpay) {
      const s = document.createElement('script')
      s.src = 'https://checkout.razorpay.com/v1/checkout.js'
      s.onload = () => resolve()
      s.onerror = () => reject(new Error('Failed to load Razorpay'))
      document.body.appendChild(s)
    } else resolve()
  })

  return new Promise<void>((resolve, reject) => {
    const Rz = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay
    const rz = new Rz({
      key: data.keyId,
      amount: data.order!.amount,
      currency: data.order!.currency,
      name: 'PujaQuick',
      description: opts.description || 'Puja booking',
      order_id: data.order!.id,
      prefill: { name: opts.name, email: opts.email, contact: opts.phone },
      handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        const verify = await fetch('/api/payments/razorpay/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(response) })
        const v = await verify.json() as { success?: boolean }
        if (verify.ok && v.success) resolve(); else reject(new Error('Payment verification failed'))
      },
      modal: { ondismiss: () => reject(new Error('Payment cancelled')) },
      theme: { color: '#5847D6' },
    })
    rz.open()
  })
}
