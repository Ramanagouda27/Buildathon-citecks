import { Link } from 'react-router-dom';
import { getStoredUser } from '../api/auth';

/*
  Images: each one sits on top of a sky-blue gradient, so if a photo URL ever
  fails to load the section still looks intentional. Swap the URLs for your own
  photos (or files in /public) at any time.
*/
const IMG = {
    hero: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80',
    schemes: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=80',
    projects: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80',
    feedback: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=1200&q=80',
};

const bg = (url) => ({
    backgroundImage: `url(${url}), linear-gradient(135deg, #bae6fd, #38bdf8)`,
});

const Icon = {
    schemes: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" />
        </svg>
    ),
    projects: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6" />
        </svg>
    ),
    feedback: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        </svg>
    ),
    age: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
    ),
    income: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 4h12M6 9h12M9 4c5 0 6 5 0 5l6 8" />
        </svg>
    ),
    bpl: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 10h6M7 14h3" />
        </svg>
    ),
};

export default function LandingPage() {
    const user = getStoredUser();

    return (
        <main>
            {/* ───────── Hero ───────── */}
            <section className="lp-hero">
                <div className="container lp-hero-grid">
                    <div>
                        <span className="lp-pill">
                            <i />
                            Municipal welfare &amp; infrastructure portal
                        </span>
                        <h1 className="lp-h1">See what your city is building, and what it owes you.</h1>
                        <p className="lp-lead">
                            NagarDrishti helps citizens find welfare schemes they qualify for, follow local
                            infrastructure projects and their budgets, and tell the municipality what is
                            actually happening on the ground.
                        </p>

                        <div className="lp-cta">
                            {user ? (
                                <>
                                    <Link to="/schemes" className="btn btn-primary btn-lg">Explore schemes</Link>
                                    <Link to="/projects" className="btn btn-secondary btn-lg">Track projects</Link>
                                    <Link to="/feedback" className="btn btn-ghost btn-lg">Submit feedback</Link>
                                </>
                            ) : (
                                <>
                                    <Link to="/register" className="btn btn-primary btn-lg">Create citizen account</Link>
                                    <Link to="/login" className="btn btn-secondary btn-lg">Login to continue</Link>
                                </>
                            )}
                        </div>

                        {!user && (
                            <p className="lp-notice">
                                Register and log in with your citizen profile to access welfare schemes,
                                municipal projects and citizen feedback.
                            </p>
                        )}
                    </div>

                    <div className="lp-visual" aria-hidden="true">
                        <div className="lp-photo" style={bg(IMG.hero)} />
                        <div className="lp-float a">
                            <h4>Ward project progress (sample)</h4>
                            <div className="big">72%</div>
                            <div className="lp-bar"><span style={{ width: '72%' }} /></div>
                            <small>Road resurfacing, Zone 4</small>
                        </div>
                        <div className="lp-float b">
                            <h4>Eligibility check</h4>
                            <div className="big">Eligible</div>
                            <small>Matched on age, income and BPL status</small>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Quick links ───────── */}
            <section className="lp-strip">
                <div className="container">
                    <div className="lp-strip-grid">
                        <Link to={user ? '/schemes' : '/login'} className="lp-strip-item">
                            <span className="lp-ico">{Icon.schemes}</span>
                            <div>
                                <h3>Welfare schemes</h3>
                                <p>{user ? 'Browse and search public schemes' : 'Login to view schemes'}</p>
                            </div>
                        </Link>
                        <Link to={user ? '/projects' : '/login'} className="lp-strip-item">
                            <span className="lp-ico">{Icon.projects}</span>
                            <div>
                                <h3>Municipal projects</h3>
                                <p>{user ? 'Follow works and budgets by area' : 'Login to view projects'}</p>
                            </div>
                        </Link>
                        <Link to={user ? '/feedback' : '/login'} className="lp-strip-item">
                            <span className="lp-ico">{Icon.feedback}</span>
                            <div>
                                <h3>Citizen feedback</h3>
                                <p>{user ? 'Report issues and upvote concerns' : 'Login to submit feedback'}</p>
                            </div>
                        </Link>
                    </div>
                </div>
            </section>

            {/* ───────── How it works ───────── */}
            <section className="lp-section">
                <div className="container">
                    <div className="lp-head center">
                        <h2 className="lp-h2">From sign-up to action in four steps</h2>
                        <p className="lp-sub">Your profile powers everything. Add it once and the portal does the matching for you.</p>
                    </div>
                    <div className="lp-steps">
                        <div className="lp-step">
                            <h3>Register</h3>
                            <p>Add your age, annual income, BPL status, pincode and ward so results fit your household and your area.</p>
                        </div>
                        <div className="lp-step">
                            <h3>Find your schemes</h3>
                            <p>Search the directory, or switch to the schemes you are eligible for.</p>
                        </div>
                        <div className="lp-step">
                            <h3>Follow local works</h3>
                            <p>See ongoing, completed and delayed projects in your pincode or ward, with allocated budgets.</p>
                        </div>
                        <div className="lp-step">
                            <h3>Speak up</h3>
                            <p>Report whether a benefit reached you, raise an issue, and upvote what others have reported.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Feature rows ───────── */}
            <section className="lp-section">
                <div className="container">
                    <div className="lp-feature">
                        <div className="lp-feature-media" style={bg(IMG.schemes)} role="img" aria-label="Community members receiving support" />
                        <div>
                            <h3>Welfare schemes, matched to you</h3>
                            <p>
                                Stop guessing which schemes apply. Search by name or benefit, or let the portal
                                filter the list using the details on your profile.
                            </p>
                            <ul className="lp-checks">
                                <li>Search the full directory by scheme name or benefit</li>
                                <li>One tap to see only the schemes you are eligible for</li>
                                <li>Clear income limits, age ranges and BPL requirements on every card</li>
                            </ul>
                            <Link to={user ? '/schemes' : '/login'} className="btn btn-primary">
                                {user ? 'Go to schemes' : 'Login to view schemes'}
                            </Link>
                        </div>
                    </div>

                    <div className="lp-feature reverse">
                        <div className="lp-feature-media" style={bg(IMG.projects)} role="img" aria-label="Infrastructure construction work">
                            <div className="lp-float c" aria-hidden="true">
                                <h4>Project status</h4>
                                <div className="big">In progress</div>
                                <small>Budget shown as allocated in ₹</small>
                            </div>
                        </div>
                        <div>
                            <h3>Know where public money is going</h3>
                            <p>
                                Every road, drain and public building has a status and a budget. Filter by pincode
                                or zone, or jump straight to projects in your own area.
                            </p>
                            <ul className="lp-checks">
                                <li>Totals for in-progress, completed and delayed works</li>
                                <li>Allocated budget for each project and for the whole locality</li>
                                <li>Keyword search across name, description, status, zone and pincode</li>
                            </ul>
                            <Link to={user ? '/projects' : '/login'} className="btn btn-primary">
                                {user ? 'Go to projects' : 'Login to view projects'}
                            </Link>
                        </div>
                    </div>

                    <div className="lp-feature">
                        <div className="lp-feature-media" style={bg(IMG.feedback)} role="img" aria-label="Citizens discussing local issues" />
                        <div>
                            <h3>Your experience becomes public record</h3>
                            <p>
                                Tell the municipality whether a scheme reached you or a project delivered what it
                                promised. Other citizens can see it and back it with an upvote.
                            </p>
                            <ul className="lp-checks">
                                <li>Share feedback on a scheme, a project or a complaint</li>
                                <li>See how many people received a benefit and the amount reported</li>
                                <li>Upvote reports so the most common problems rise to the top</li>
                            </ul>
                            <Link to={user ? '/feedback' : '/login'} className="btn btn-primary">
                                {user ? 'Go to feedback' : 'Login to submit feedback'}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Eligibility ───────── */}
            <section className="lp-section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <div className="lp-eligible">
                        <div>
                            <h2>Eligibility is checked on three things</h2>
                            <p>
                                Your age, your annual income and your BPL status are compared with each scheme&rsquo;s
                                rules, so you only see what you can actually apply for.
                            </p>
                        </div>
                        <div className="lp-criteria">
                            <div className="lp-criterion">
                                <span className="lp-ico">{Icon.age}</span>
                                <div><b>Age</b><span>Minimum and maximum age set by each scheme</span></div>
                            </div>
                            <div className="lp-criterion">
                                <span className="lp-ico">{Icon.income}</span>
                                <div><b>Annual income</b><span>Compared against the scheme&rsquo;s income ceiling</span></div>
                            </div>
                            <div className="lp-criterion">
                                <span className="lp-ico">{Icon.bpl}</span>
                                <div><b>BPL status</b><span>Required by some schemes, ignored by others</span></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Project status ───────── */}
            <section className="lp-section">
                <div className="container">
                    <div className="lp-head">
                        <h2 className="lp-h2">Every project has a clear status</h2>
                        <p className="lp-sub">Works are grouped so you can tell at a glance what is moving, what is done and what is stuck.</p>
                    </div>
                    <div className="lp-status">
                        <div className="card">
                            <h3 className="card-title"><span className="lp-dot" style={{ background: '#0ea5e9' }} />In progress</h3>
                            <p className="card-desc" style={{ marginBottom: 0 }}>Work is underway. Check the allocated budget and your ward&rsquo;s share.</p>
                        </div>
                        <div className="card">
                            <h3 className="card-title"><span className="lp-dot" style={{ background: '#14b8a6' }} />Completed</h3>
                            <p className="card-desc" style={{ marginBottom: 0 }}>Finished works in your area. Leave feedback on how they turned out.</p>
                        </div>
                        <div className="card">
                            <h3 className="card-title"><span className="lp-dot" style={{ background: '#94a3b8' }} />Delayed</h3>
                            <p className="card-desc" style={{ marginBottom: 0 }}>Behind schedule. Raise it through feedback so others can upvote.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Final CTA ───────── */}
            <section className="lp-final">
                <div className="container lp-final-inner">
                    <h2>{user ? `Welcome back, ${user.fullName}` : 'Start with your ward'}</h2>
                    <p>
                        {user
                            ? 'Pick up where you left off: check your eligible schemes or see what is being built near you.'
                            : 'Create a free citizen account and see the schemes and projects that matter to your household.'}
                    </p>
                    <div className="lp-cta">
                        {user ? (
                            <>
                                <Link to="/schemes" className="btn btn-primary btn-lg">Explore schemes</Link>
                                <Link to="/projects" className="btn btn-secondary btn-lg">Track projects</Link>
                            </>
                        ) : (
                            <>
                                <Link to="/register" className="btn btn-primary btn-lg">Register citizen account</Link>
                                <Link to="/login" className="btn btn-secondary btn-lg">Login</Link>
                            </>
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
}