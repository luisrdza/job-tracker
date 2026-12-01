import SystemHealthBanner from "./components/SystemHealthBanner";
import JobList from "./components/JobList";

export default function App() {
    return (
        <main>
            <h1>JobTracker Dashboard</h1>
            <SystemHealthBanner />
            <JobList />
        </main>
    )
}   