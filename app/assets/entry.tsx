console.log('Remix3 Store - Client bundle loaded')

document.addEventListener('DOMContentLoaded', () => {
  let cartForms = document.querySelectorAll('form[data-cart-action]')
  for (let form of cartForms) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      let action = (form as HTMLFormElement).getAttribute('data-cart-action') || ''
      let formData = new FormData(form as HTMLFormElement)
      try {
        let res = await fetch(action, { method: 'POST', body: formData })
        if (res.redirected) {
          window.location.href = res.url
        } else {
          window.location.reload()
        }
      } catch (err) {
        console.error('Cart action failed:', err)
      }
    })
  }
})
