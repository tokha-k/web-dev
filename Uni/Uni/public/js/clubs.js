/*-- List of available university clubs. Each club has a name, category, description, image and list of activities.
--*/

const DEFAULT_CLUB_BANNER = '/images/clubs/placeholder-club.svg';
let clubs = [];

async function loadClubs() {
  try {
    const response = await fetch('/clubs');
    if (!response.ok) throw new Error(`Failed to load clubs: ${response.status}`);
    clubs = await response.json();
    console.log("works");
  } catch (err) {
    console.error(err);
  }
  renderClubs();
}

async function loadCategories() {
  try {
    const response = await fetch('/categories');
    if (!response.ok) throw new Error(`Failed to load categories: ${response.status}`);
    const categories = await response.json();
    categories.forEach((category) => {
      const button = document.createElement('button');
      button.className = 'category-tab';
      button.type = 'button';
      button.role = 'tab';
      button.setAttribute('aria-selected', 'false');
      button.dataset.category = category.name;
      button.textContent = category.name;
      dom.categoriesContainer.append(button);
    });
    dom.categoryTabs = dom.categoriesContainer.querySelectorAll('.category-tab');
  } catch (err) {
    console.error(err);
  }
}

loadClubs();
loadCategories();

/*
const clubs = [
  {
    name: 'Music Club',
    category: 'Arts & Performance',
    description: 'Find your sound, perform together, and celebrate music on campus.',
    image: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=900&q=80',
    activities: ['Open-mic evenings', 'Band rehearsals', 'Campus performances']
  },
  {
    name: 'Volleyball Club',
    category: 'Sports & Recreation',
    description: 'Train, compete, and enjoy the game with teammates from across campus.',
    image: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=900&q=80',
    activities: ['Weekly training sessions', 'Friendly tournaments', 'Beginner skill clinics']
  },
  {
    name: 'Volunteering Club',
    category: 'Volunteering & Social Impact',
    description: 'Make a positive difference through practical local community projects.',
    image: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=80',
    activities: ['Community clean-ups', 'Charity drives', 'Mentoring initiatives']
  },
  {
    name: 'Science Club',
    category: 'Academic & Science',
    description: 'Explore big questions through experiments, talks, and hands-on discovery.',
    image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80',
    activities: ['Science talks', 'Lab demonstrations', 'Research challenges']
  },
  {
    name: 'Enactus',
    category: 'Business & Entrepreneurship',
    description: 'Turn ideas into sustainable projects that create real social impact.',
    image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80',
    activities: ['Startup workshops', 'Social enterprise projects', 'Pitch practice']
  },
  {
    name: 'Korean Club',
    category: 'Languages & Culture',
    description: 'Discover Korean language, culture, food, films, and new friendships.',
    image: 'https://images.unsplash.com/photo-1548115184-bc6544d06a58?auto=format&fit=crop&w=900&q=80',
    activities: ['Conversation circles', 'Film and culture nights', 'Korean food workshops']
  }
];
*/
/* --Get references to HTML elements used by JavaScript.
   This allows the script to update the page and respond to user actions.
--*/
const dom = typeof document !== 'undefined' ? {
  categoriesContainer: document.getElementById('categories'),
  categoryTabs: document.querySelectorAll('.category-tab'),
  clearSearch: document.getElementById('clearSearch'),
  clubCount: document.getElementById('clubCount'),
  clubGrid: document.getElementById('clubGrid'),
  clubModal: document.getElementById('clubModal'),
  emptyState: document.getElementById('emptyState'),
  joinButton: document.getElementById('joinButton'),
  joinMessage: document.getElementById('joinMessage'),
  mainNavLinks: document.querySelectorAll('.main-nav a'),
  modalActivities: document.getElementById('modalActivities'),
  modalCategory: document.getElementById('modalCategory'),
  modalClose: document.getElementById('modalClose'),
  modalDescription: document.getElementById('modalDescription'),
  modalImage: document.getElementById('modalImage'),
  modalTitle: document.getElementById('modalTitle'),
  placeholderButtons: document.querySelectorAll('[data-placeholder]'),
  searchInput: document.getElementById('clubSearch'),
  toast: document.getElementById('toast')
} : null;

// Store the currently selected category and other interface information.
let selectedCategory = 'All Clubs';
let lastFocusedElement;
let toastTimeout;

// Filter clubs by their selected category and the text entered in the search bar.
function filterClubs(items, category, searchTerm) {
  const query = searchTerm.trim().toLowerCase();

  return items.filter((club) => {
    const matchesCategory = category === 'All Clubs' || club.category_name === category;
    const searchableText = `${club.name} ${club.category_name} ${club.description}`.toLowerCase();

    return matchesCategory && searchableText.includes(query);
  });
}

// Display the clubs that match the current search and category.
function renderClubs() {
  const visibleClubs = filterClubs(clubs, selectedCategory, dom.searchInput.value);
 // Create a card for each club and display it on the page.
  dom.clubGrid.innerHTML = visibleClubs.map((club) => `
    <article class="club-card">
      <img src="${club.banner || DEFAULT_CLUB_BANNER}" alt="${club.name} members and activities" loading="lazy">
      <div class="club-card-body">
        <h2>${club.name}</h2>
        <p class="club-category">${club.category_name}</p>
        <p class="club-description">${club.description}</p>
        <button class="details-button" type="button" data-club="${club.name}">View Details</button>
      </div>
    </article>
  `).join('');
  dom.emptyState.hidden = visibleClubs.length !== 0;
  dom.clubCount.textContent = `${visibleClubs.length} 
  ${visibleClubs.length === 1 ? 'club' : 'clubs'} shown`;
  dom.clearSearch.hidden = !dom.searchInput.value;
}

// Change the selected category and update the active tab.
function setActiveCategory(categoryTab) {
  selectedCategory = categoryTab.dataset.category;

  dom.categoryTabs.forEach((tab) => {
    const isActive = tab === categoryTab;

    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });

  renderClubs();
}
// Open a modal window with more information about the selected club.
function openModal(club) {
  // Remember which element was selected before opening the modal.
  lastFocusedElement = document.activeElement;

   // Fill the modal with information about the selected club.
  dom.modalImage.src = club.banner || DEFAULT_CLUB_BANNER;
  dom.modalImage.alt = `${club.name} members and activities`;
  dom.modalCategory.textContent = club.category_name;
  dom.modalTitle.textContent = club.name;
  dom.modalDescription.textContent = club.description;
  const activities = Array.isArray(club.activities) ? club.activities : [];
  dom.modalActivities.innerHTML = activities.length > 0
    ? activities.map((activity) => `<li>${activity}</li>`).join('')
    : '<li>Activities coming soon.</li>';
  // Reset the registration message and display the modal.
  dom.joinMessage.textContent = '';
  dom.clubModal.classList.add('open');
  dom.clubModal.setAttribute('aria-hidden', 'false');
  // Prevent scrolling behind the modal and move focus to its close button.
  document.body.style.overflow = 'hidden';
  dom.modalClose.focus();
}

// Close the club details modal and return focus to the previous element.
function closeModal() {
  dom.clubModal.classList.remove('open');
  dom.clubModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';

  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}
// Display a temporary notification message on the page.
function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.add('show');

  // Remove the notification automatically after a short delay.
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    dom.toast.classList.remove('show');
  }, 2800);
}

function handleCategoryKeydown(event, tab = event.currentTarget) {
  const navigationKeys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

  if (!navigationKeys.includes(event.key)) {
    return;
  }

  event.preventDefault();

  const tabs = Array.from(dom.categoryTabs);
  const currentIndex = tabs.indexOf(tab);
  let nextIndex = currentIndex;
//Move to the previous or next tab, or jump to the first or last tab.
  if (event.key === 'ArrowLeft') {
    nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  } else if (event.key === 'ArrowRight') {
    nextIndex = (currentIndex + 1) % tabs.length;
  } else if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = tabs.length - 1;
  }

  tabs[nextIndex].focus();
  setActiveCategory(tabs[nextIndex]);
}
// Clear the search field and display all clubs again.
function clearSearch() {
  dom.searchInput.value = '';
  renderClubs();
  dom.searchInput.focus();
}
// Close the modal when the user clicks outside its content.
function handleModalClick(event) {
  if (event.target === dom.clubModal) {
    closeModal();
  }
}
// Allow users to close the modal by pressing the Escape key.
function handleDocumentKeydown(event) {
  if (event.key === 'Escape' && dom.clubModal.classList.contains('open')) {
    closeModal();
  }
}
// Display a placeholder message when a user tries to join a club.
function showJoinPlaceholder() {
  dom.joinMessage.textContent = 'Club registration is coming soon.';
}
// Update the active navigation link when the user selects another section.
function setActiveNavigationLink(activeLink) {
  dom.mainNavLinks.forEach((link) => {
    link.classList.toggle('active', link === activeLink);
  });
}

function handleClubGridClick(event) {
  const detailsButton = event.target.closest('.details-button');

  if (!detailsButton) {
    return;
  }

  const selectedClub = clubs.find((club) => club.name === detailsButton.dataset.club);

  if (selectedClub) {
    openModal(selectedClub);
  } 
}

// Set up event listeners to handle user interactions across the website.
function initializeEventListeners() {

   // Handle category selection and keyboard navigation.
  dom.categoriesContainer.addEventListener('click', (event) => {
    const tab = event.target.closest('.category-tab');
    if (tab) setActiveCategory(tab);
  });
  dom.categoriesContainer.addEventListener('keydown', (event) => {
    const tab = event.target.closest('.category-tab');
    if (tab) handleCategoryKeydown(event, tab);
  });
 // Handle search, modal buttons and club registration.
  dom.clubGrid.addEventListener('click', handleClubGridClick);
  dom.searchInput.addEventListener('input', renderClubs);
  dom.clearSearch.addEventListener('click', clearSearch);
  dom.modalClose.addEventListener('click', closeModal);
  dom.clubModal.addEventListener('click', handleModalClick);
  document.addEventListener('keydown', handleDocumentKeydown);
  dom.joinButton.addEventListener('click', showJoinPlaceholder);

   // Display notification messages for buttons that are not fully implemented yet.
  dom.placeholderButtons.forEach((button) => {
    button.addEventListener('click', () => showToast(button.dataset.placeholder));
  });
 // Update the active navigation link when a section is selected.
  dom.mainNavLinks.forEach((link) => {
    link.addEventListener('click', () => setActiveNavigationLink(link));
  });
}
// Start the club directory by setting up events and displaying the clubs.
function initializeClubDirectory() {
  initializeEventListeners();
  renderClubs();
}
// Export the filtering function so it can also be tested separately.
if (typeof module !== 'undefined') {
  module.exports = { filterClubs };
}
// Initialize the website only when the required HTML elements are available.
if (dom) {
  initializeClubDirectory();
}