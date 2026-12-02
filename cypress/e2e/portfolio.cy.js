/// <reference types="cypress" />
/* global beforeEach, cy, Cypress, describe, expect, it */

describe('Portfolio App E2E Tests', () => {
  beforeEach(() => {
    // The opening plays once per browser session and covers the page while it does.
    // These tests are about the pages, so each starts the way a returning visitor would.
    cy.on('window:before:load', (win) => win.sessionStorage.setItem('portfolio-opening-played', '1'))
    cy.visit('/')
  })

  describe('Homepage Tests', () => {
    it('loads homepage successfully', () => {
      cy.get('h1').should('contain', 'Anton Ilin')
      cy.title().should('not.be.empty')
    })

    it('displays welcome message with name', () => {
      cy.contains('Anton Ilin').should('be.visible')
    })

    it('displays the school and location', () => {
      cy.contains('Centennial College, Toronto').should('be.visible')
    })

    it('links the landing page to the filmstrip', () => {
      cy.contains('See the work').click()
      cy.url().should('include', '/projects')
    })
  })

  describe('Navigation Tests', () => {
    it('navigates to About page', () => {
      cy.get('nav').contains('About').click()
      cy.url().should('include', '/about')
      cy.get('h1').should('contain', 'Anton Ilin')
    })

    it('navigates to Projects page', () => {
      cy.get('nav').contains('Work').click()
      cy.url().should('include', '/projects')
      cy.get('h1').should('contain', 'Selected work')
    })

    it('shows work experience and education on the About page', () => {
      cy.visit('/about')
      cy.contains('a', 'Education').click()
      cy.url().should('include', '/about#education')
      cy.contains('h2', 'Work experience').should('exist')
      cy.contains('h3', 'Artificial Intelligence and Software Engineering').should('be.visible')
    })

    it('sends the old Education address to the About page', () => {
      cy.visit('/education')
      cy.url().should('include', '/about#education')
    })

    it('navigates to Contact page', () => {
      cy.get('nav').contains('Contact').click()
      cy.url().should('include', '/contact')
      cy.get('h1 a').should('have.attr', 'href', 'mailto:antonilin107@gmail.com')
    })

    it('sends addresses of pages that no longer exist somewhere useful', () => {
      cy.visit('/contact/form')
      cy.url().should('match', /\/contact$/)
      cy.visit('/login')
      cy.url().should('eq', Cypress.config().baseUrl + '/')
    })

    it('can navigate back to Home from any page', () => {
      cy.get('nav').contains('About').click()
      cy.get('[aria-label="Anton Ilin, home"]').click()
      cy.url().should('eq', Cypress.config().baseUrl + '/')
    })
  })

  describe('About Page Tests', () => {
    beforeEach(() => {
      cy.visit('/about')
    })

    it('displays the fact sheet', () => {
      cy.contains('Toronto, Canada').should('be.visible')
    })

    it('displays download resume button', () => {
      cy.contains('Download my resume').should('be.visible')
    })

    it('mentions skills', () => {
      cy.contains('React, TypeScript, JavaScript, Python, Java, C#, SQL').should('be.visible')
    })
  })

  describe('Projects Page Tests', () => {
    beforeEach(() => {
      cy.visit('/projects')
    })

    it('displays project list', () => {
      cy.contains('Autonomous Warehouse Robot').should('be.visible')
      cy.get('[aria-label^="Open project:"]').should('have.length', 5)
    })

    it('displays a gallery with directional buttons only where applicable', () => {
      cy.get('[aria-label="Open project: Autonomous Warehouse Robot"]').click()
      cy.url().should('include', '/projects/warehouse-robot')
      cy.contains('button', 'The warehouse in Gazebo').click()
      cy.get('[aria-label="Enlarge The warehouse in Gazebo"]').click()
      cy.get('.lightbox-overlay').should('be.visible').within(() => {
        cy.get('[aria-label="Previous image"]').should('not.exist')
        cy.get('[aria-label="Next image"]').click()
        cy.get('[aria-label="Previous image"]').should('be.visible')
        cy.get('[aria-label="Next image"]').click()
        cy.get('[aria-label="Next image"]').should('not.exist')
        cy.get('[aria-label="Close gallery"]').click()
      })
      cy.get('.lightbox-overlay').should('not.exist')
      cy.contains('a', 'Back to work').click()
      cy.url().should('match', /\/projects$/)
    })
  })

  describe('Contact Page Tests', () => {
    beforeEach(() => {
      cy.visit('/contact')
    })

    it('displays the address and the form', () => {
      cy.contains('h1', 'antonilin107').should('be.visible')
      cy.contains('button', 'Copy address').should('be.visible')
      cy.get('form.build-form').should('be.visible')
    })

    it('can fill out the contact form', () => {
      cy.get('input[name="name"]').type('Test User')
      cy.get('input[name="email"]').type('test@example.com')
      cy.get('textarea[name="message"]').type('This is a test message for E2E testing.')

      cy.get('input[name="name"]').should('have.value', 'Test User')
      cy.get('input[name="email"]').should('have.value', 'test@example.com')
    })

    it('refuses to send an empty form', () => {
      cy.get('button[type="submit"]').should('contain', 'Send').click()
      cy.get('input[name="name"]').then(($input) => expect($input[0].checkValidity()).to.equal(false))
    })

    it('answers the visitor once the message is handed over', () => {
      // No real message leaves the test: the form service is answered here,
      // and without a form key the page would open the mail app, which is stubbed.
      cy.intercept('POST', 'https://api.web3forms.com/submit', { success: true })
      cy.window().then((win) => cy.stub(win, 'open'))
      cy.get('input[name="name"]').type('Test User')
      cy.get('input[name="email"]').type('test@example.com')
      cy.get('textarea[name="message"]').type('This is a test message for E2E testing.')
      cy.get('button[type="submit"]').click()
      cy.get('form.build-form [role="status"]').invoke('text').should('match', /Thanks, Test User|mail app/)
    })
  })

  describe('Footer Tests', () => {
    it('displays the name with the current year', () => {
      cy.visit('/contact')
      const currentYear = new Date().getFullYear()
      cy.get('footer').should('contain', currentYear.toString())
      cy.get('footer').should('contain', 'Anton Ilin')
    })
  })
})
