import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildContactMessage } from '../src/lib/contactMessage.js'

test('phone and message use separate EmailJS template fields', () => {
  assert.deepEqual(buildContactMessage({ name: ' John ', email: ' contact@gmail.com ', phone: ' +1 (123) 456-7890 ', message: ' Project inquiry... ' }), {
    from_name: 'John', reply_to: 'contact@gmail.com', phone: '+1 (123) 456-7890', message: 'Project inquiry...',
  })
})

test('no phone leaves the message unchanged and required content cannot be whitespace', () => {
  assert.equal(buildContactMessage({ name: 'John', email: 'contact@gmail.com', phone: '', message: 'Project inquiry...' }).message, 'Project inquiry...')
  assert.equal(buildContactMessage({ name: 'John', email: 'contact@gmail.com', phone: '', message: 'Project inquiry...' }).phone, 'Not provided')
  assert.throws(() => buildContactMessage({ name: ' ', email: 'contact@gmail.com', message: 'Hello' }), /name/i)
  assert.throws(() => buildContactMessage({ name: 'John', email: 'contact@gmail.com', message: ' ' }), /message/i)
})
