import './style.css'

// __SKETCHES__ / __SUB_SKETCHES__ are filled in by vite.config.js from the folders inside folder/
const base = `${import.meta.env.BASE_URL}folder/`

const links = __SKETCHES__
  .map((name) => {
    const subs = __SUB_SKETCHES__
      .filter((path) => path.startsWith(`${name}/`))
      .map((path) => `<li><a href="${base}${path}/">${path.split('/')[1]}</a></li>`)
      .join('')
    return `<li><a href="${base}${name}/">${name}</a>${subs ? `<ul class="sub">${subs}</ul>` : ''}</li>`
  })
  .join('')

document.querySelector('#app').innerHTML = `
  <h1>Creative Coding</h1>
  <ul>${links}</ul>
`
