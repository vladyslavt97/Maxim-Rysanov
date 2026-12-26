// The supplied opening of Bartók’s Viola Concerto. One staff space is 10 units.
// In the middle, the quadratic bow of each line is y = x(240 - x)/3600.
function staffY(x: number) {
    return x * (240 - x) / 3600;
}

function Flat({ x }: { x: number }) {
    return (
        <path transform={`translate(${x} ${staffY(x) + 5})`}
            d="M-1 -15H.2V-3C7 -9 9 -.5 3 2.7L-1 5ZM.2 3.2C6 -1.2 4 -6 .2 -1.6Z"
            fillRule="evenodd" />
    );
}

function Note({ x, pitch, stem }: { x: number; pitch: number; stem: number }) {
    const side = stem < 0 ? 5.5 : -5.5;
    return (
        <g transform={`translate(${x} ${staffY(x) + pitch})`}>
            <ellipse rx="6.6" ry="4.3" transform="rotate(-23)" />
            <path d={`M${side} 0v${stem}`} stroke="currentColor" strokeWidth="1.25" />
        </g>
    );
}

export default function HeroStaff() {
    return (
        <svg className="hero-staff" aria-hidden="true" viewBox="0 0 1000 180" preserveAspectRatio="none">
            <g className="staff-curve">
                {[0, 10, 20, 30, 40].map(y => (
                    <path key={y} className="staff-line" pathLength="1" transform={`translate(0 ${y})`}
                        d="M-280 -78 C-178 -39 -111 -7.4 0 0 Q120 8 240 0 C360 -8 475 2 600 26" />
                ))}
                <g className="staff-ink">
                    {/* Treble clef, with the spiral centred on the G line. */}
                    <g>
                        <path d="M4 -13C-3 -8 -2 1 -.5 12L5 47C6 56 -2 59 -7 54
                            C-11 50 -7 45 -3.5 47.5C-.5 50 -3 54 -6 53
                            C-2 56 4.5 54 3.5 47L-2 12C-4 0 -4 -8 4 -13Z" />
                        <path d="M4 -13C14 3 1 11 -6 20C-15 32 -6 42 3 39
                            C12 36 9 23 1 25C-4 26 -6 33 -.8 35
                            C-10 33 -7 20 2 20C15 20 16 38 3 40.5
                            C-10 43 -19 27 -8 15C-1 7 9 1 4 -9
                            Q-.5 -8 -2 1Q-2.5 -8 4 -13Z" />
                        {[1, 21].map(y => (
                            <path key={y} transform={`translate(20 ${y})`}
                                d="M9 0H14L3 13H9V9L13 5V13H16V15H13V18L15 19H6L9 18V15H0V13Q7 6 9 0Z" />
                        ))}
                    </g>
                    <g>
                        <Note x={56} pitch={25} stem={-33} />
                        <text x="44" y="61" fontFamily="Georgia, serif" fontSize="19"
                            fontWeight="bold" fontStyle="italic">mp</text>
                    </g>
                    <g><Note x={91} pitch={0} stem={34} /></g>
                    <g>
                        <Flat x={109} />
                        <Note x={124} pitch={5} stem={34} />
                    </g>
                    <g><Note x={160} pitch={15} stem={35} /></g>
                    <g>
                        <Note x={184} pitch={20} stem={33} />
                        <path d="M153.9 48L179.1 50V55L153.9 53Z" />
                    </g>
                    <g>
                        <path d="M204 2V42" stroke="currentColor" strokeWidth="1.45" />
                        <Flat x={215} />
                        <path transform={`translate(230 ${staffY(230) + 5})`} fillRule="evenodd"
                            d="M-8 0C-8 -7 8 -7 8 0S-8 7 -8 0ZM-3 -1C-3 5 3 6 3 1S-3 -6 -3 -1Z" />
                    </g>
                    <path className="staff-slur" d="M64 9C90 -17 155 -19 184 9C154 -15 91 -13 64 9Z" />
                </g>
            </g>
        </svg>
    );
}
