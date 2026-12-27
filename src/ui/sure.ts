/** A yes or no question in the game's own font. The browser's confirm() can't be styled. */
export const sure = (question: string, yes: string, no: string) => new Promise<boolean>(done => {
  const box = document.createElement('dialog'), form = document.createElement('form'), text = document.createElement('p'), row = document.createElement('div')
  form.method = 'dialog'
  text.id = 'sure'
  text.textContent = question
  box.setAttribute('aria-labelledby', 'sure')
  row.className = 'actions'
  for (const [label, value] of [[no, ''], [yes, 'yes']]) {
    const button = document.createElement('button')
    button.className = value ? 'btn second' : 'btn'
    button.value = value
    button.textContent = label
    row.append(button)
  }
  form.append(text, row)
  box.append(form)
  box.onclose = () => {
    done(box.returnValue === 'yes')
    // Let it finish fading out.
    void Promise.allSettled(box.getAnimations().map(a => a.finished)).then(() => box.remove())
  }
  document.body.append(box)
  box.showModal()
})
