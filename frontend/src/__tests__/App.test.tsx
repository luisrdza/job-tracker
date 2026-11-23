import { render, screen } from '@testing-library/react'
import App from '../App'

describe('App', () => {
    it('renders the JobTracker Dashboard heading', () => {
        render(<App />)
        const heading = screen.getByRole('heading', { name: 'JobTracker Dashboard' })
        expect(heading).toBeInTheDocument()
    })
})   