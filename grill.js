const menuRoot = document.querySelector('#menu-list');
const filterRoot = document.querySelector('#category-filters');
const searchInput = document.querySelector('#menu-search');
const resultCount = document.querySelector('#result-count');
const menuGroups = Array.isArray(window.GRAFTON_MENU) ? window.GRAFTON_MENU : [];
let activeCategory = 'All';

const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
const allItems = menuGroups.flatMap((group) => group.items.map(([name, price, description = '']) => ({
  name,
  price,
  description,
  category: group.category,
})));

function renderFilters() {
  if (!filterRoot) return;
  filterRoot.replaceChildren();
  const categories = ['All', ...menuGroups.map((group) => group.category)];

  categories.forEach((category) => {
    const button = document.createElement('button');
    const count = category === 'All'
      ? allItems.length
      : menuGroups.find((group) => group.category === category).items.length;
    button.className = 'filter-chip';
    button.type = 'button';
    button.textContent = category === 'All' ? `All dishes · ${count}` : `${category} · ${count}`;
    button.setAttribute('aria-pressed', String(category === activeCategory));
    button.addEventListener('click', () => {
      activeCategory = category;
      renderFilters();
      renderMenu();
    });
    filterRoot.append(button);
  });
}

function createMenuItem(item) {
  const row = document.createElement('article');
  row.className = 'menu-item';

  const details = document.createElement('div');
  const name = document.createElement('span');
  name.className = 'item-name';
  name.textContent = item.name;
  details.append(name);

  if (item.description) {
    const description = document.createElement('span');
    description.className = 'item-description';
    description.textContent = item.description;
    details.append(description);
  }

  const price = document.createElement('span');
  price.className = 'item-price';
  price.textContent = euro.format(item.price);
  row.append(details, price);
  return row;
}

function renderMenu() {
  if (!menuRoot) return;
  const query = searchInput?.value.trim().toLocaleLowerCase('en-IE') ?? '';
  const visibleGroups = menuGroups
    .filter((group) => activeCategory === 'All' || group.category === activeCategory)
    .map((group) => ({
      ...group,
      matchingItems: group.items
        .map(([name, price, description = '']) => ({ name, price, description, category: group.category }))
        .filter((item) => `${item.name} ${item.description} ${item.category}`.toLocaleLowerCase('en-IE').includes(query)),
    }))
    .filter((group) => group.matchingItems.length > 0);

  menuRoot.replaceChildren();
  const visibleCount = visibleGroups.reduce((total, group) => total + group.matchingItems.length, 0);
  resultCount.textContent = query || activeCategory !== 'All'
    ? `${visibleCount} ${visibleCount === 1 ? 'item' : 'items'} found`
    : `${allItems.length} menu items · ${menuGroups.length} categories`;

  if (visibleCount === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No dishes match that search. Try another name or category.';
    menuRoot.append(empty);
    return;
  }

  visibleGroups.forEach((group) => {
    const section = document.createElement('section');
    section.className = 'menu-group';
    const headingRow = document.createElement('div');
    headingRow.className = 'menu-group-title';
    const heading = document.createElement('h3');
    heading.textContent = group.category;
    const total = document.createElement('span');
    total.textContent = `${group.matchingItems.length} ${group.matchingItems.length === 1 ? 'ITEM' : 'ITEMS'}`;
    headingRow.append(heading, total);
    const items = document.createElement('div');
    items.className = 'menu-items';
    group.matchingItems.forEach((item) => items.append(createMenuItem(item)));
    section.append(headingRow, items);
    menuRoot.append(section);
  });
}

renderFilters();
renderMenu();
searchInput?.addEventListener('input', renderMenu);

document.querySelectorAll('[data-menu-category]').forEach((shortcut) => {
  shortcut.addEventListener('click', () => {
    activeCategory = shortcut.dataset.menuCategory;
    renderFilters();
    renderMenu();
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();

const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');
if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const open = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!open));
    navToggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
    siteNav.classList.toggle('is-open', !open);
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
      siteNav.classList.remove('is-open');
    });
  });
}
