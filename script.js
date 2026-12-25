const heroNavigation = document.querySelector('.hero .nav')
const menuToggle = heroNavigation?.querySelector('.nav__toggle')
const menuLinks = heroNavigation?.querySelector('.nav__links')
const menuCta = heroNavigation?.querySelector('.nav__cta')
const compactLogo = document.querySelector('.compact-logo')

const setMenuOpen = (isOpen) => {
  heroNavigation?.classList.toggle('is-open', isOpen)
  menuToggle?.setAttribute('aria-expanded', String(isOpen))
}

menuToggle?.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true')
})

menuLinks?.addEventListener('click', (event) => {
  if (event.target instanceof Element && event.target.closest('a')) {
    setMenuOpen(false)
  }
})

menuCta?.addEventListener('click', () => setMenuOpen(false))

document.addEventListener('click', (event) => {
  if (!heroNavigation?.contains(event.target)) setMenuOpen(false)
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && heroNavigation?.classList.contains('is-open')) {
    setMenuOpen(false)
    menuToggle?.focus({ preventScroll: true })
  }
})

const desktopMenuQuery = window.matchMedia('(min-width: 601px)')
const secondScreen = document.querySelector('#about')
let isCompactMenu = false
let compactMenuReadyFrame = 0

const updateDesktopMenu = () => {
  const shouldBeCompact =
    desktopMenuQuery.matches &&
    secondScreen &&
    secondScreen.getBoundingClientRect().top <= 24

  if (shouldBeCompact === isCompactMenu) return

  isCompactMenu = shouldBeCompact
  setMenuOpen(false)

  if (compactMenuReadyFrame) {
    cancelAnimationFrame(compactMenuReadyFrame)
    compactMenuReadyFrame = 0
  }

  heroNavigation?.classList.remove('is-menu-ready')
  heroNavigation?.classList.toggle('is-compact', shouldBeCompact)
  compactLogo?.classList.toggle('is-visible', shouldBeCompact)

  if (shouldBeCompact) {
    compactMenuReadyFrame = requestAnimationFrame(() => {
      compactMenuReadyFrame = requestAnimationFrame(() => {
        compactMenuReadyFrame = 0
        if (heroNavigation?.classList.contains('is-compact')) {
          heroNavigation.classList.add('is-menu-ready')
        }
      })
    })
  }
}

desktopMenuQuery.addEventListener('change', () => {
  setMenuOpen(false)
  updateDesktopMenu()
})

window.addEventListener('scroll', updateDesktopMenu, { passive: true })
window.addEventListener('resize', updateDesktopMenu)
updateDesktopMenu()

const signupSection = document.querySelector('#signup')
const heroBrand = document.querySelector('.hero__brand')
if (signupSection && heroNavigation && typeof IntersectionObserver === 'function') {
  const signupNavigationObserver = new IntersectionObserver(([entry]) => {
    const isSignupVisible = entry.isIntersecting && entry.intersectionRatio >= 0.08
    heroNavigation.classList.toggle('nav-hidden', isSignupVisible)
    compactLogo?.classList.toggle('nav-hidden', isSignupVisible)
    heroBrand?.classList.toggle('nav-hidden', isSignupVisible)
    if (isSignupVisible) setMenuOpen(false)
  }, { threshold: [0, 0.08] })
  signupNavigationObserver.observe(signupSection)
}

const cursorTrail = document.querySelector('.cursor-trail')

if (cursorTrail) {
  const trailEnabled = window.matchMedia(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
  )
  let targetX = 0
  let targetY = 0
  let trailX = 0
  let trailY = 0
  let trailFrame = 0

  const paintTrail = () => {
    cursorTrail.style.setProperty('--cursor-x', `${trailX}px`)
    cursorTrail.style.setProperty('--cursor-y', `${trailY}px`)
  }

  const followPointer = () => {
    trailFrame = 0
    const dx = targetX - trailX
    const dy = targetY - trailY

    if (Math.hypot(dx, dy) < 0.3) {
      trailX = targetX
      trailY = targetY
    } else {
      trailX += dx * 0.22
      trailY += dy * 0.22
      trailFrame = requestAnimationFrame(followPointer)
    }

    paintTrail()
  }

  const hideTrail = () => {
    cursorTrail.classList.remove('is-visible')
    cancelAnimationFrame(trailFrame)
    trailFrame = 0
  }

  document.addEventListener('pointermove', (event) => {
    if (!trailEnabled.matches || event.pointerType !== 'mouse') return

    targetX = event.clientX + 10
    targetY = event.clientY + 10
    if (!cursorTrail.classList.contains('is-visible')) {
      trailX = targetX
      trailY = targetY
      paintTrail()
      cursorTrail.classList.add('is-visible')
    } else if (!trailFrame) {
      trailFrame = requestAnimationFrame(followPointer)
    }
  }, { passive: true })

  document.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) hideTrail()
  })
  window.addEventListener('blur', hideTrail)
  trailEnabled.addEventListener('change', hideTrail)
}

const form = document.querySelector('.signup__form')
const status = document.querySelector('.form-status')
const submitButton = form?.querySelector('button[type="submit"]')

form?.addEventListener('submit', async (event) => {
  event.preventDefault()

  if (!form.checkValidity()) {
    status.textContent = 'Введи корректный e-mail.'
    form.reportValidity()
    return
  }

  status.textContent = 'Отправляем…'
  submitButton.disabled = true
  form.setAttribute('aria-busy', 'true')

  try {
    const response = await fetch(form.action, {
      method: form.method,
      body: new FormData(form),
      headers: {
        Accept: 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Formspree returned ${response.status}`)
    }

    status.textContent = 'Спасибо! Заявка отправлена.'
    window.ym?.(114247548, 'reachGoal', 'lead_sent')
    form.reset()
  } catch (error) {
    console.error('Не удалось отправить форму:', error)
    status.textContent = 'Не получилось отправить. Попробуй ещё раз.'
  } finally {
    submitButton.disabled = false
    form.removeAttribute('aria-busy')
  }
})

const heroEqualizer = document.querySelector('.hero__equalizer')

if (heroEqualizer && document.fonts && typeof ResizeObserver === 'function') {
  const letters = [...heroEqualizer.querySelectorAll('.hero__letter')]
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { willReadFrequently: true })

  const findRuns = (length, isFilled) => {
    const runs = []
    let start = -1
    for (let index = 0; index <= length; index += 1) {
      if (index < length && isFilled(index)) {
        if (start === -1) start = index
      } else if (start !== -1) {
        runs.push([start, index])
        start = -1
      }
    }
    return runs
  }

  const splitGlyph = (letter, letterIndex) => {
    const source = letter.firstElementChild
    const glyph = source.textContent
    const { width, height, top } = source.getBoundingClientRect()
    if (!width || !height) return

    // Measure the browser's baseline so the slices match the existing text.
    const baselineMarker = document.createElement('span')
    baselineMarker.style.display = 'inline-block'
    source.append(baselineMarker)
    const baseline = baselineMarker.getBoundingClientRect().top - top
    baselineMarker.remove()

    const { fontSize, fontWeight, fontFamily } = getComputedStyle(source)
    const scale = Math.max(1, Math.ceil(300 / parseFloat(fontSize)))
    canvas.width = Math.ceil(width * scale)
    canvas.height = Math.ceil(height * scale)
    context.scale(scale, scale)
    context.font = `${fontWeight} ${fontSize} ${fontFamily}`
    context.fillText(glyph, 0, baseline)

    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    const hasPixel = (x, y) => data[(y * canvas.width + x) * 4 + 3] > 0
    const columns = findRuns(canvas.width, (x) => {
      for (let y = 0; y < canvas.height; y += 1) {
        if (hasPixel(x, y)) return true
      }
      return false
    })

    const modules = document.createDocumentFragment()
    columns.forEach(([left, right], columnIndex) => {
      const rows = findRuns(canvas.height, (y) => {
        for (let x = left; x < right; x += 1) {
          if (hasPixel(x, y)) return true
        }
        return false
      })

      rows.forEach(([top, bottom], rowIndex) => {
        const module = document.createElement('span')
        const art = document.createElement('span')
        module.className = 'hero__module'
        art.className = 'hero__module-art'
        art.dataset.glyph = glyph
        module.style.setProperty('--module-x', `${left / scale}px`)
        module.style.setProperty('--module-y', `${top / scale}px`)
        module.style.setProperty('--module-width', `${(right - left) / scale}px`)
        module.style.setProperty('--module-height', `${(bottom - top) / scale}px`)
        module.style.setProperty('--module-delay', `${-110 * (letterIndex * 3 + columnIndex) - rowIndex * 230}ms`)
        module.style.setProperty('--module-tempo', `${2300 + ((columnIndex + rowIndex) % 4) * 170}ms`)
        module.append(art)
        modules.append(module)
      })
    })

    if (modules.childElementCount < 2) return
    letter.style.setProperty('--glyph-width', `${width}px`)
    letter.style.setProperty('--glyph-height', `${height}px`)
    letter.replaceChildren(source, modules)
    letter.classList.add('is-modular')
  }

  if (context) {
    Promise.all([
      document.fonts.load('400 24px EQUALIZER'),
      document.fonts.load('700 24px EQUALIZER'),
    ]).then((faces) => {
      if (faces.some((loaded) => !loaded.length)) return
      const observer = new ResizeObserver(() => letters.forEach(splitGlyph))
      observer.observe(heroEqualizer)
    }).catch(() => {
      // The wordmark remains readable as text if the font cannot be loaded.
    })
  }
}

const aboutCopy = document.querySelector('.band-about__copy')

if (aboutCopy && CSS.supports('background-clip', 'text')) {
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
  let wordCount = 0
  let aboutFrame = 0

  for (const block of aboutCopy.querySelectorAll('h2, p')) {
    for (const node of [...block.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) continue

      const parts = node.textContent.match(/\s+|\S+/g) ?? []
      node.replaceWith(...parts.map((part) => {
        if (!part.trim()) return part

        const word = document.createElement('span')
        word.className = 'band-about__word'
        word.style.setProperty('--word-index', wordCount)
        word.textContent = part
        wordCount += 1
        return word
      }))
    }
  }

  const updateAboutReveal = () => {
    aboutFrame = 0
    if (!motion.matches) return

    const { top, height } = aboutCopy.getBoundingClientRect()
    const start = window.innerHeight * 0.78
    const distance = Math.max(height + window.innerHeight * 0.08, window.innerHeight * 0.28)
    const progress = Math.min(1, Math.max(0, (start - top) / distance))
    aboutCopy.style.setProperty('--about-progress', progress * wordCount)
  }

  const requestAboutReveal = () => {
    if (motion.matches && !aboutFrame) {
      aboutFrame = requestAnimationFrame(updateAboutReveal)
    }
  }

  window.addEventListener('scroll', requestAboutReveal, { passive: true })
  window.addEventListener('resize', requestAboutReveal)
  motion.addEventListener('change', requestAboutReveal)
  document.fonts?.ready.then(requestAboutReveal)
  requestAboutReveal()
}

const concert = document.querySelector('.concert')

if (concert) {
  const stage = concert.querySelector('.concert__stage')
  const words = [...concert.querySelectorAll('.concert__title span')]
  const frames = [...concert.querySelectorAll('.concert__frame')]
  const mobile = window.matchMedia('(max-width: 800px)')
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
  const clampProgress = (progress) => Math.min(1, Math.max(0, progress))
  const easeOut = (progress) => 1 - (1 - clampProgress(progress)) ** 3
  let animationFrame = 0
  let activeFrame = -1

  const moveWords = (progress, distance, unit) => {
    const offset = distance * (1 - progress)
    words[0].style.setProperty('--concert-word-x', `${-offset}${unit}`)
    words[1].style.setProperty('--concert-word-x', `${offset}${unit}`)
  }

  const updateConcert = () => {
    animationFrame = 0
    concert.classList.toggle('is-scroll-animated', motion.matches)
    if (!motion.matches) return

    const { top } = concert.getBoundingClientRect()
    if (mobile.matches) {
      const progress = (window.innerHeight * 0.82 - top) / (window.innerHeight * 0.22)
      moveWords(easeOut(progress), 115, '%')
      return
    }

    const scrollDistance = Math.max(1, concert.offsetHeight - stage.offsetHeight)
    const lead = Math.min(scrollDistance * 0.45, window.innerHeight * 0.3)
    const progress = clampProgress((lead - top) / (scrollDistance + lead))
    const photo = easeOut((progress - 0.04) / 0.7)
    const caption = easeOut((progress - 0.34) / 0.36)

    moveWords(easeOut((progress - 0.02) / 0.62), 62, 'vw')
    concert.style.setProperty('--concert-inset-y', `${44 * (1 - photo)}%`)
    concert.style.setProperty('--concert-inset-x', `${46 * (1 - photo)}%`)
    concert.style.setProperty('--concert-photo-y', `${48 * (1 - photo)}vh`)
    concert.style.setProperty('--concert-photo-scale', String(0.82 + 0.18 * photo))
    concert.style.setProperty('--concert-caption-opacity', String(caption))
    concert.style.setProperty('--concert-caption-y', `${3 * (1 - caption)}vw`)

    const frame = Math.min(frames.length, Math.floor(clampProgress(-top / scrollDistance) * 6))
    if (frame !== activeFrame) {
      frames[activeFrame]?.classList.remove('is-current')
      frames[frame]?.classList.add('is-current')
      activeFrame = frame
    }
  }

  const requestConcertUpdate = () => {
    if (!animationFrame) animationFrame = requestAnimationFrame(updateConcert)
  }

  window.addEventListener('scroll', requestConcertUpdate, { passive: true })
  window.addEventListener('resize', requestConcertUpdate)
  motion.addEventListener('change', requestConcertUpdate)
  requestConcertUpdate()
}

document.querySelectorAll('.service-process__toggle').forEach((toggle) => {
  const card = toggle.closest('.service-process__card')
  const photo = card.querySelector('.service-process__back')

  toggle.addEventListener('click', () => {
    const flipped = card.classList.toggle('is-flipped')
    toggle.setAttribute('aria-pressed', String(flipped))
    photo.setAttribute('aria-hidden', String(!flipped))
  })
})

const audienceOptions = [...document.querySelectorAll('.service-audience__options button')]
const audiencePhoto = document.querySelector('.service-audience__photo')
const audienceLead = document.querySelector('.service-audience__lead')
const audienceDescriptions = audienceLead?.querySelectorAll('[data-audience-copy]')
const defaultAudience = audienceOptions.find((option) => option.getAttribute('aria-pressed') === 'true')

if (audienceLead && typeof IntersectionObserver === 'function') {
  const audienceObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    audienceLead.classList.add('is-in-view')
    audienceObserver.disconnect()
  }, { threshold: 0.25 })

  audienceObserver.observe(audienceLead)
}

audienceOptions.forEach((option) => {
  option.addEventListener('click', () => {
    audienceOptions.forEach((item) => {
      item.setAttribute('aria-pressed', String(item === option))
    })
    audienceDescriptions?.forEach((description) => {
      description.hidden = description.dataset.audienceCopy !== option.dataset.audience
    })
    audiencePhoto.classList.toggle('has-alternative', option !== defaultAudience)
    audiencePhoto.style.backgroundImage = `url("${option.dataset.image}")`
    audiencePhoto.setAttribute('aria-label', option.dataset.alt)
  })
})
