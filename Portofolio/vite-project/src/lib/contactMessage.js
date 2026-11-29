export function buildContactMessage(values) {
  const name = values.name.trim()
  const email = values.email.trim()
  const phone = (values.phone || '').trim()
  const message = values.message.trim()
  if (!name) throw new Error('Please enter your name.')
  if (!email) throw new Error('Please enter your email.')
  if (!message) throw new Error('Please enter a message.')
  return {
    from_name: name,
    reply_to: email,
    message: phone ? `Phone: ${phone}\n\n${message}` : message,
  }
}
