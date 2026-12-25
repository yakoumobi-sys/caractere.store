type IconName = 'location' | 'whatsapp' | 'user' | 'menu' | 'x' | 'pen' | 'shirt' | 'check' | 'badge' | 'truck' | 'zoom' | 'closeup' | 'plus' | 'chev' | 'insta'

export function Icon({ name }: { name: IconName }) {
  return <svg className="ic" aria-hidden="true" viewBox="0 0 24 24"><use href={`#cr-${name}`} /></svg>
}

export function HomeIcons() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <symbol id="cr-location" viewBox="0 0 24 24"><circle cx="12" cy="10" r="2.8"/><path d="M19.3 10c0 5-7.3 12-7.3 12S4.7 15 4.7 10a7.3 7.3 0 1 1 14.6 0Z"/></symbol>
        <symbol id="cr-whatsapp" viewBox="0 0 24 24"><path d="M3.2 21.2 4.4 17a9.3 9.3 0 1 1 3.4 3.1L3.2 21.2Z"/><path fill="currentColor" stroke="none" d="M9.3 7.3c.2.1.8 1.7 1 2.1.3.7-.4 1.2-.7 1.6-.2.2-.1.4 0 .6.9 1.5 2.1 2.5 3.5 3 .3.1.5 0 .6-.2l.9-1c.2-.3.4-.4.7-.2l2.1 1c.5.3.1 1.5-.2 1.9-.5.7-1.5 1.1-2.4 1-3.4-.3-7.8-4.2-8.1-7.4-.1-1.2.6-2 1.1-2.4.3-.3 1.2-.3 1.5 0Z"/></symbol>
        <symbol id="cr-user" viewBox="0 0 24 24"><circle cx="12" cy="7.4" r="4"/><path d="M4.3 21v-1.7a5.5 5.5 0 0 1 5.5-5.5h4.4a5.5 5.5 0 0 1 5.5 5.5V21"/></symbol>
        <symbol id="cr-menu" viewBox="0 0 24 24"><path d="M2 6h20M2 12h20M2 18h20"/></symbol>
        <symbol id="cr-x" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></symbol>
        <symbol id="cr-pen" viewBox="0 0 24 24"><path d="m12 5 5-3 5 5-3 5-3.5 8L2 22 4 8 12 5Zm0 0 7 7M2 22l7.4-7.5"/><circle cx="11" cy="13" r="2.3"/></symbol>
        <symbol id="cr-shirt" viewBox="0 0 24 24"><path d="m8 3-6 3.4 2.1 5L6 10.3V21h12V10.3l1.9 1.1 2.1-5L16 3c-.4 3.8-7.6 3.8-8 0Z"/></symbol>
        <symbol id="cr-check" viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></symbol>
        <symbol id="cr-badge" viewBox="0 0 24 24"><path d="M9.3 3.4C10 1.2 14 1.2 14.7 3.4c2.7-1.2 5.5 1.1 5.1 3.8 2.9 1 3 5.1.8 6.4 1.5 2.5-.3 6.1-3.3 6.1-1.2 2.8-4.2 3-5.3 1.4-1.1 1.6-4.1 1.4-5.3-1.4-3 0-4.8-3.6-3.3-6.1-2.2-1.3-2.1-5.4.8-6.4-.4-2.7 2.4-5 5.1-3.8Z"/><path d="m8 12 2.6 2.6L16 9"/></symbol>
        <symbol id="cr-truck" viewBox="0 0 24 24"><path d="M1.5 7V5h12v12H9m-5 0H2M13.5 8h5.3l3.6 4v5h-1.6M13 17h3M1 10h6M2 13h3M22 12h-5V8"/><circle cx="6.5" cy="17.5" r="2.3"/><circle cx="18.5" cy="17.5" r="2.3"/></symbol>
        <symbol id="cr-zoom" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></symbol>
        <symbol id="cr-closeup" viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></symbol>
        <symbol id="cr-plus" viewBox="0 0 24 24"><path d="M4 12h16M12 4v16"/></symbol>
        <symbol id="cr-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
        <symbol id="cr-insta" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".65"/></symbol>
      </defs>
    </svg>
  )
}
