# Contact email template

The contact form sends four separate EmailJS template parameters:
`from_name`, `reply_to`, `phone`, and `message`. An empty optional phone is
sent as `Not provided`. The message contains only the visitor's message.

In the EmailJS dashboard, edit the template identified by
`VITE_EMAILJS_TEMPLATE_ID`. Add a **Phone** field with `{{phone}}` between
Email and Message, or replace the template body with
`emailjs-contact-template.html` using the code editor. Keep the recipient
address and service settings unchanged. Set Reply-To to `{{reply_to}}`.

Save the remote template alongside deploying the updated form. Merely
adding a parameter in the application does not display it in the email;
the saved EmailJS template must reference it.
