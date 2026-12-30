/*=============== SHOW & CLOSE MENU ===============*/
const navMenu = document.getElementById('nav-menu'),
      navToggle = document.getElementById('nav-toggle'),
      navClose = document.getElementById('nav-close')

/* Show menu */
if(navToggle){
   navToggle.addEventListener('click', () =>{
      navMenu.classList.add('show-menu')
   })
}

/* Hide menu */
if(navClose){
   navClose.addEventListener('click', () =>{
      navMenu.classList.remove('show-menu')
   })
}

/*=============== REMOVE MOBILE MENU ===============*/
const navLink = document.querySelectorAll('.nav__link')

const linkAction = () =>{
   const navMenu = document.getElementById('nav-menu')
   // When we click on each nav__link, we remove the show-menu class
   navMenu.classList.remove('show-menu')
}
navLink.forEach(n => n.addEventListener('click', linkAction))

/*=============== CHANGE HEADER STYLES ===============*/
const scrollHeader = () =>{
   const header = document.getElementById('header')
   // Add the .scroll-header class if the bottom scroll of the viewport is greater than 50
   this.scrollY >= 50 ? header.classList.add('scroll-header') 
                      : header.classList.remove('scroll-header')
}
window.addEventListener('scroll', scrollHeader)

/*=============== SWIPER TOUR ===============*/
const swiperTour = new Swiper('.tour__swiper', {
   grabCursor: true,
   slidesPerView: 'auto',
   loop: true,
   spaceBetween: 16,
   speed: 600,

   breakpoints: {
      1150: {
         slidesPerView: 3,
         spaceBetween: 24,
      },
   },
   autoplay: {
      delay: 3000,
      disableOnInteraction: false,
   },
})


/*=============== SHOW SCROLL UP ===============*/ 
const scrollUp = () =>{
   const scrollUp = document.getElementById('scroll-up')
   // Add the .show-scroll class if the bottom scroll of the viewport is greater than 350
   this.scrollY >= 350 ? scrollUp.classList.add('show-scroll')
                       : scrollUp.classList.remove('show-scroll')
}
window.addEventListener('scroll', scrollUp)

/*=============== SCROLL SECTIONS ACTIVE LINK ===============*/
const sections = document.querySelectorAll('section[id]')

// Link the ID of each section (section id="home") to each link (a href="#home") 
// and activate the link with the class .active-link
const scrollActive = () => {
   // We get the position by scrolling down
   const scrollY = window.scrollY

   sections.forEach(section => {
      const id = section.id, // id of each section
            top = section.offsetTop - 50, // Distance from the top edge
            height = section.offsetHeight, // Element height
            link = document.querySelector('.nav__menu a[href*=' + id + ']') // id nav link

      if(!link) return

      link.classList.toggle('active-link', scrollY > top && scrollY <= top + height)
   })
}
window.addEventListener('scroll', scrollActive)

/*=============== HOME BACKGROUND CHANGE ===============*/
gsap.registerPlugin(CustomEase)
CustomEase.create('travel', '0.76, 0, 0.24, 1')

const home = document.getElementById('home'),
      homeBg = document.getElementById('home-bg'),
      homeNew = document.getElementById('home-new'),
      homeTitle = document.querySelector('.home__title'),
      homeTags = document.querySelectorAll('.home__tag')

let isAnimating = false

// Preload the images so the first animation doesn't stutter
homeTags.forEach(tag => new Image().src = tag.dataset.img)

// Creates a clip-path circle (position relative to the home)
const getCircle = (radius, x, y) => `circle(${radius}px at ${x}px ${y}px)`

const changeBackground = (tag) =>{
   if(isAnimating || tag.classList.contains('active-tag')) return
   isAnimating = true

   // Active tag
   homeTags.forEach(t => t.classList.remove('active-tag'))
   tag.classList.add('active-tag')

   const homeRect = home.getBoundingClientRect(),
         tagRect = tag.getBoundingClientRect(),
         w = home.offsetWidth,
         h = home.offsetHeight

   // 1. Small circle on top of the clicked tag
   const tagCircle = getCircle(tagRect.height / 2,
                               tagRect.left - homeRect.left + tagRect.width / 2,
                               tagRect.top - homeRect.top + tagRect.height / 2)

   // 2. Floating circle in the center
   const centerCircle = getCircle(Math.min(w, h) * 0.25, w / 2, h / 2)

   // 3. Circle that covers the whole home (distance to the corner)
   const fullCircle = getCircle(Math.hypot(w / 2, h / 2), w / 2, h / 2)

   homeNew.src = tag.dataset.img
   gsap.set(homeNew, {visibility: 'visible', clipPath: tagCircle})

   const tl = gsap.timeline({
      onComplete: () =>{
         // The new image becomes the background
         homeBg.src = tag.dataset.img
         homeBg.decode().catch(() =>{}).then(() =>{
            gsap.set(homeBg, {clearProps: 'scale,filter'})
            gsap.set(homeNew, {visibility: 'hidden', clearProps: 'clipPath'})
            isAnimating = false
         })
      }
   })

   tl.fromTo(homeBg, {scale: 1, filter: 'brightness(1)'},
                     {scale: 1.12, filter: 'brightness(0.5)', duration: 1.15, ease: 'power2.inOut'}, 0)
     .fromTo(homeNew, {clipPath: tagCircle}, {clipPath: centerCircle, duration: 0.45, ease: 'travel'}, 0)
     .to(homeTitle, {opacity: 0, y: -16, duration: 0.25, ease: 'power2.in'}, 0.3)
     .fromTo(homeNew, {clipPath: centerCircle}, {clipPath: fullCircle, duration: 0.6, ease: 'travel'}, 0.55)
     .to(homeTitle, {opacity: 1, y: 0, duration: 0.45, ease: 'power3.out'}, 0.85)
}

homeTags.forEach(tag => tag.addEventListener('click', () => changeBackground(tag)))

/*=============== GSAP ANIMATION ===============*/
gsap.registerPlugin(ScrollTrigger, SplitText)

// Reusable reveal: element goes up and appears when it enters the screen
const revealUp = (target, trigger, vars = {}) =>{
   gsap.from(target, {
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {trigger: trigger || target, start: 'top 85%'},
      ...vars,
   })
}

const mm = gsap.matchMedia()

// Animations only if the user doesn't prefer reduced motion
mm.add('(prefers-reduced-motion: no-preference)', () =>{
   /* Home (on load) */
   isAnimating = true

   const homeSplit = SplitText.create('.home__title', {type: 'lines, chars', mask: 'lines'})

   // Pulse on the second tag to show that the tags are clickable
   const pulseTag = homeTags[1]

   const tagPulse = gsap.timeline({repeat: -1, repeatDelay: 2.8, paused: true})
      .fromTo(pulseTag, {boxShadow: '0 0 0 0 hsla(0, 0%, 100%, 0.6)'},
                        {boxShadow: '0 0 0 12px hsla(0, 0%, 100%, 0)', duration: 1.2, ease: 'power2.out'})
      .to(pulseTag, {scale: 1.06, duration: 0.3, ease: 'power2.out', yoyo: true, repeat: 1}, 0)

   // With the first click on any tag the pulse ends and doesn't come back
   const stopPulse = () =>{
      tagPulse.kill()
      gsap.set(pulseTag, {clearProps: 'boxShadow,scale'})
   }
   homeTags.forEach(tag => tag.addEventListener('click', stopPulse, {once: true}))

   gsap.timeline({onComplete: () =>{
      isAnimating = false
      tagPulse.play()
   }})
       .from(homeBg, {scale: 1.25, duration: 1.8, ease: 'power2.out'}, 0)
       .from('.header', {y: -40, opacity: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all'}, 0.2)
       .from(homeSplit.chars, {yPercent: -100, duration: 0.8, stagger: 0.03, ease: 'travel'}, 0.3)
       .from('.home__button', {y: -40, opacity: 0, duration: 0.6, ease: 'power3.out'}, 0.9)
       .from('.home__profile', {y: -40, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(2)'}, 1)
       .from('.home__booked', {y: -40, opacity: 0, duration: 0.5, ease: 'power3.out'}, 1.2)
       .from('.home__tag', {y: -40, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(2)'}, 1.2)

   /* Section subtitles and titles (lines with mask) */
   // Experience is excluded: its texts enter after the image reveal
   const notExperience = (element) => !element.closest('.experience')

   gsap.utils.toArray('.section__subtitle').filter(notExperience).forEach(subtitle => revealUp(subtitle, null, {y: 20}))

   gsap.utils.toArray('.section__title').filter(notExperience).forEach(title =>{
      SplitText.create(title, {
         type: 'lines',
         mask: 'lines',
         autoSplit: true,
         onSplit: (self) => gsap.from(self.lines, {
            yPercent: 100,
            duration: 1,
            stagger: 0.12,
            ease: 'travel',
            scrollTrigger: {trigger: title, start: 'top 85%'},
         }),
      })
   })

   /* Tour */
   revealUp('.tour__data .button', '.tour__data')

   const tourImgs = gsap.utils.toArray('.tour__img')
                     .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)

   gsap.timeline({scrollTrigger: {trigger: '.tour__swiper', start: 'top 80%'}})
       .from(tourImgs, {x: 120, opacity: 0, filter: 'blur(12px)', duration: 1.2, stagger: 0.15,
                        ease: 'power3.out', clearProps: 'filter'})
       .from('.tour__info', {y: 20, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out'}, 0.6)

   /* Explore */
   revealUp('.explore__description', '.explore__data')

   gsap.utils.toArray('.explore__card').forEach(card =>{
      const img = card.querySelector('.explore__img'),
            info = card.querySelectorAll('.explore__name, .explore__button')

      gsap.set(img, {transition: 'none'}) // Avoids conflict with the CSS hover transition

      gsap.timeline({
         scrollTrigger: {trigger: card, start: 'top 85%'},
         onComplete: () => gsap.set([card, img], {clearProps: 'clipPath,transform,transition'}),
      })
          .fromTo(card, {clipPath: 'inset(100% 0% 0% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'travel'})
          .from(img, {scale: 1.4, duration: 1.4, ease: 'power3.out'}, 0)
          .from(info, {y: 20, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power3.out'}, 0.6)
   })

   /* Destination */
   revealUp('.destination__description', '.destination__data')

   // Gallery reveal: each card opens like a curtain from the top
   const destinationCards = gsap.utils.toArray('.destination__card')

   // Initial state (hidden until they enter the screen)
   gsap.set(destinationCards, {clipPath: 'inset(100% 0% 0% 0%)'})
   gsap.set('.destination__img', {scale: 1.3})
   gsap.set('.destination__content > *', {y: 20, opacity: 0})

   const revealCard = (card, delay) =>{
      const price = card.querySelector('.destination__price').firstChild,
            value = parseInt(price.textContent.replace(/\D/g, '')),
            counter = {value: 0}

      price.textContent = price.textContent.replace(/\d+/, 0)

      gsap.timeline({delay: delay})
          .to(card, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'travel', clearProps: 'clipPath'})
          .to(card.querySelector('.destination__img'), {scale: 1, duration: 1.4, ease: 'power3.out'}, 0)
          .to(card.querySelectorAll('.destination__content > *'),
              {y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: 'power3.out'}, 0.5)
          .from(card.querySelectorAll('.destination__stars i'),
                {scale: 0, opacity: 0, duration: 0.4, stagger: 0.04, ease: 'back.out(3)'}, 0.7)
          // The price counts from 0 to its value
          .to(counter, {
             value: value,
             duration: 1.5,
             ease: 'power2.out',
             snap: {value: 1},
             onUpdate: () => price.textContent = price.textContent.replace(/\d+/, counter.value),
          }, 0.7)
   }

   // Cards that enter the screen together are revealed in cascade (left to right)
   ScrollTrigger.batch(destinationCards, {
      start: 'top 85%',
      once: true,
      onEnter: (batch) => batch.forEach((card, i) => revealCard(card, i * 0.15)),
   })

   revealUp('.destination__button')

   /* Steps */
   gsap.fromTo('.steps__img', {clipPath: 'inset(0% 100% 0% 0% round 16px)'}, {
      clipPath: 'inset(0% 0% 0% 0% round 16px)',
      duration: 1.2,
      ease: 'travel',
      scrollTrigger: {trigger: '.steps__img', start: 'top 85%'},
   })

   gsap.fromTo('.steps__img', {y: 40}, {
      y: -40,
      ease: 'none',
      scrollTrigger: {trigger: '.steps__img', start: 'top bottom', end: 'bottom top', scrub: true},
   })

   revealUp('.steps__card', '.steps__cards', {stagger: 0.12})

   /* Experience */
   const experienceBg = document.querySelector('.experience__bg'),
         experienceCircle = document.querySelector('.experience__button div')

   // Parallax of the image with the scroll
   gsap.fromTo(experienceBg, {yPercent: -8}, {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: {trigger: '.experience', start: 'top bottom', end: 'bottom top', scrub: true},
   })

   // First the image is revealed (arch window), then the texts enter
   SplitText.create('.experience .section__title', {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>{
         gsap.set(experienceCircle, {transition: 'none'}) // Avoids conflict with the CSS hover transition

         return gsap.timeline({
            scrollTrigger: {trigger: '.experience', start: 'top 70%'},
            onComplete: () => gsap.set(experienceCircle, {clearProps: 'transform,transition'}),
         })
            .fromTo(experienceBg,
               {clipPath: 'inset(30% 35% 30% 35% round 200px)', scale: 1.4},
               {clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1.2, duration: 1.4, ease: 'travel'})
            .from('.experience .section__subtitle', {y: -20, opacity: 0, duration: 0.5, ease: 'power3.out'}, 0.9)
            .from(self.lines, {yPercent: 100, duration: 0.9, stagger: 0.12, ease: 'travel'}, 1)
            .from('.experience__description', {y: 30, opacity: 0, duration: 0.6, ease: 'power3.out'}, 1.3)
            .from('.experience__button', {scale: 0.6, opacity: 0, duration: 0.6, ease: 'back.out(2)'}, 1.5)
            .from(experienceCircle, {rotation: -360, duration: 0.8, ease: 'power3.out'}, 1.5)
      },
   })

   /* Footer */
   revealUp('.footer__info > *', '.footer', {stagger: 0.1})
   revealUp('.footer__content > div', '.footer__content', {stagger: 0.15})
   revealUp('.footer__link', '.footer__links', {y: 20, stagger: 0.06})

   // The line and the copyright are revealed from left to right
   gsap.fromTo('.footer__group', {clipPath: 'inset(0% 100% 0% 0%)'}, {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.2,
      ease: 'travel',
      scrollTrigger: {trigger: '.footer__group', start: 'top 95%'},
   })
})

// Recalculates the positions when the images finish loading
window.addEventListener('load', () => ScrollTrigger.refresh())
