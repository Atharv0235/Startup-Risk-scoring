import { redirect } from 'next/navigation';

export default function LandingPage() {
    // The CDN tailwind styles break when combined with the next.js layout
    // We redirect to the raw HTML file hosted in the public directory
    redirect('/landing.html');
}
