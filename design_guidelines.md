# ESP32 WiFi Security & Power Management Dashboard - Design Guidelines

## Design Approach
**Material Design System** - Optimized for technical dashboards with data-heavy interfaces. Material Design provides excellent patterns for real-time monitoring, status indicators, and complex data visualization essential for security testing tools.

## Core Design Principles
1. **Information Density Over Minimalism** - Maximize useful data visibility for developers
2. **Glanceable Status** - Critical metrics (WiFi status, battery, attack progress) immediately visible
3. **Technical Clarity** - Precise, unambiguous labeling for technical parameters
4. **Real-time Feedback** - Live updates for scans, attacks, and power metrics

---

## Typography System

**Font Family:** Roboto Mono (primary for technical data), Roboto (secondary for UI labels)
- **Headers:** Roboto 24px (semibold) for section titles
- **Body/Data:** Roboto Mono 14px (regular) for technical readouts, IPs, BSSIDs
- **Labels:** Roboto 12px (medium) for UI controls
- **Metrics:** Roboto Mono 18px (bold) for critical stats (signal strength, battery %)
- **Logs:** Roboto Mono 13px (regular) for console output

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, and 8 for consistent rhythm
- Component padding: `p-4` to `p-6`
- Section spacing: `space-y-6` or `gap-6`
- Card margins: `m-4`
- Tight groupings: `space-x-2` for inline elements

**Grid Structure:**
- **Desktop:** 3-column dashboard layout (`grid-cols-3`)
  - Left: Status panel (network info, power metrics)
  - Center: Main action area (scanner, attack controls)
  - Right: Real-time logs and activity feed
- **Tablet:** 2-column layout (`md:grid-cols-2`)
- **Mobile:** Single column stack (`grid-cols-1`)

**Container Widths:**
- Full-width dashboard: `max-w-7xl mx-auto`
- Content sections: `p-6` consistent padding

---

## Component Library

### Status Cards (Material Design Elevated Cards)
**Network Information Card:**
- Current SSID, BSSID, channel display
- Signal strength meter (visual bar + dBm value)
- Encryption type badge
- Connection status indicator (connected/scanning/idle)

**Power Management Card:**
- Battery percentage with icon indicator
- Voltage readout (precise to 2 decimals)
- Current draw measurement
- Sleep mode toggle with estimated runtime

**Device Info Card:**
- ESP32 model and MAC address
- WiFi interface status (wlan0)
- IP address and gateway info
- Uptime counter

### Action Panels (Material Design Contained Buttons)
**WiFi Scanner Panel:**
- Large "Start Scan" button (primary action)
- Filter controls: WPS-enabled only, signal threshold
- Scan interval selector
- Results count indicator

**Attack Interface Panel:**
- Target network selector (dropdown of scanned networks)
- Attack type selector: Pixie Dust, PIN prediction
- Progress bar with percentage
- Stop/Pause controls
- Success/failure status alerts

### Data Display Components
**Network Results Table:**
- Sortable columns: SSID, BSSID, Channel, Signal, Security, WPS Status
- Row highlighting: WPS-enabled networks in accent treatment
- Expandable rows for additional details
- Select checkbox for targeting

**Real-time Log Console:**
- Fixed-height scrollable area (`h-96`)
- Monospace font for technical output
- Auto-scroll to latest
- Timestamp prefixes
- Log level indicators (info, warning, error, success)

**Configuration Panel:**
- Form inputs for WiFi credentials
- Interface selector (wlan0, wlan1)
- Power mode dropdown (normal, low-power, deep-sleep)
- Save/Apply buttons

### Navigation & Controls
**Top App Bar (Material Design):**
- ESP32 logo/icon + "WiFi Security Tool" title
- Status indicators (WiFi connected, battery level)
- Settings gear icon
- Developer info link (Gtajisan - ffjisan804@gmail.com)

**Bottom Action Bar:**
- Quick actions: Scan, Stop All, Clear Logs, Export Results
- Status text: "Ready" / "Scanning..." / "Attack in progress"

### Visual Indicators
**Signal Strength Bars:**
- 5-bar visualization
- Numerical dBm value
- Icon representation

**Battery Indicator:**
- Percentage number
- Battery icon with fill level
- Charging/discharging state

**Progress Indicators:**
- Linear progress bars for scans/attacks
- Percentage text overlay
- Estimated time remaining

**Status Badges:**
- WPS Available (prominent)
- Encryption type (WPA2, WPA3, WEP, Open)
- Connection state (Connected, Idle, Error)

---

## Animations
**Minimal, Functional Animations Only:**
- Pulse effect on "Scanning..." status
- Progress bar smooth fill
- New log entry fade-in (subtle)
- Toast notifications slide-in from top

---

## Developer Credits Section
**Footer Area:**
- "Developed by Gtajisan" with email: ffjisan804@gmail.com
- GitHub link to project
- FARHAN-Shot attribution
- License information (GPL-3.0)
- Version number

---

## Images
**No hero images** - This is a functional dashboard, not a marketing page. Technical tools prioritize data over imagery.

**Optional Icon Set:**
- WiFi signal icons
- Battery status icons
- Security/lock icons
- Attack type icons (Pixie Dust, bruteforce symbols)
Use Material Design Icons library via CDN.

---

## Accessibility
- High contrast for readability in various lighting (developer environments)
- Keyboard shortcuts for common actions (Scan: S, Stop: Esc)
- Screen reader labels for all status indicators
- Focus states on all interactive elements
- Monospace fonts remain readable at 13px minimum