// Which navigations cross-fade (TransitionRouter): moving to another page does. A link within the page
// (/#contact) glides there instead (ScrollToTop), and a new query (?category=) keeps the page in place.
export const fadesBetween = (from, to) => from.pathname !== to.pathname;
