/*
 * Write your client-side JS code in this file.  Don't forget to include your
 * name and @oregonstate.edu email address below.
 *
 * Name:Thampanhaboth Punnareay
 * Email: punnaret@oregonstate.edu
 */

/* 1. ELEMENT LOOKUPS (IDs per the provided index.html) */
const postsContainer = document.querySelector('#posts');

// Modal + backdrop + buttons
const openModalBtn = document.querySelector('#sell-something-button');
const modal        = document.querySelector('#sell-something-modal');
const backdrop     = document.querySelector('#modal-backdrop');
const btnClose     = document.querySelector('#modal-close');
const btnCancel    = document.querySelector('#modal-cancel');
const btnAccept    = document.querySelector('#modal-accept');

// Modal inputs
const inText  = document.querySelector('#post-text-input');
const inPhoto = document.querySelector('#post-photo-input');
const inPrice = document.querySelector('#post-price-input');
const inCity  = document.querySelector('#post-city-input');
const condRadios = [
  '#post-condition-new',
  '#post-condition-excellent',
  '#post-condition-good',
  '#post-condition-fair',
  '#post-condition-poor'
].map(sel => document.querySelector(sel));

// Filters (left sidebar)
const fText    = document.querySelector('#filter-text');
const fMin     = document.querySelector('#filter-min-price');
const fMax     = document.querySelector('#filter-max-price');
const fCity    = document.querySelector('#filter-city');        // <select>
const fCondBox = document.querySelector('#filter-condition');   // checkboxes container
const fBtn     = document.querySelector('#filter-update-button');

/* Keep a stable list to support re-filtering and preserve order */
let masterPosts = Array.from(postsContainer.querySelectorAll('.post'));

/* 2. MODAL OPEN/CLOSE - clear input everytime we close the modal */
function openModal() {
  modal.classList.remove('hidden');
  backdrop.classList.remove('hidden');
}

function clearModalInputs() {
  inText.value = '';
  inPhoto.value = '';
  inPrice.value = '';
  inCity.value = '';
  for (let i = 0; i < condRadios.length; i++) {
    condRadios[i].checked = false;
  }
}

function closeModal() {
  modal.classList.add('hidden');
  backdrop.classList.add('hidden');
  clearModalInputs();
}

/* Event for modal buttons */
openModalBtn.addEventListener('click', openModal);
btnClose.addEventListener('click', closeModal);
btnCancel.addEventListener('click', closeModal);

/* 3. VALIDATION HELPERS (required fields + numeric price) */
function selectedCondition() {
  const hit = condRadios.find(r => r && r.checked);
  return hit ? hit.value : '';
}

function inputsAreValid() {
  const text  = inText.value.trim();
  const photo = inPhoto.value.trim();
  const price = Number(inPrice.value);
  const city  = inCity.value.trim();
  const cond  = selectedCondition();
  return text && photo && city && cond && Number.isFinite(price) && price >= 0;
}

/* 4. SAFE POST FACTORY */
function buildPost({ text, photoURL, price, city, condition }) {
  const post = document.createElement('div');
  post.className = 'post';
  post.setAttribute('data-price', String(price));
  post.setAttribute('data-city', city);
  post.setAttribute('data-condition', condition);

  const contents = document.createElement('div');
  contents.className = 'post-contents';

  const imgWrap = document.createElement('div');
  imgWrap.className = 'post-image-container';
  const img = document.createElement('img');
  img.src = photoURL;        
  img.alt = text;            
  imgWrap.appendChild(img);

  const info = document.createElement('div');
  info.className = 'post-info-container';

  const title = document.createElement('a');
  title.href = '#';
  title.className = 'post-title';
  title.textContent = text; 

  const priceSpan = document.createElement('span');
  priceSpan.className = 'post-price';
  priceSpan.textContent = `$${price}`;

  const citySpan = document.createElement('span');
  citySpan.className = 'post-city';
  citySpan.textContent = `(${city})`;

  info.appendChild(title);
  info.appendChild(document.createTextNode(' '));
  info.appendChild(priceSpan);
  info.appendChild(document.createTextNode(' '));
  info.appendChild(citySpan);

  contents.appendChild(imgWrap);
  contents.appendChild(info);
  post.appendChild(contents);

  return post;
}

/* 5. EXTRA CREDIT: add new city to the city to the options */
function maybeAddCityToDropdown(city) {
  if (!fCity) return;
  const exists = Array.from(fCity.options).some(
    o => o.value.toLowerCase() === city.toLowerCase()
  );
  if (!exists) {
    const opt = document.createElement('option');
    opt.value = city;
    opt.textContent = city;
    fCity.appendChild(opt);
  }
}

/* 6. CREATE POST FLOW - accept button */
btnAccept.addEventListener('click', () => {
  if (!inputsAreValid()) {
    alert('Please complete description, photo URL, price (number), city, and condition.');
    return; // modal remains open 
  }

  const newPost = buildPost({
    text: inText.value.trim(),
    photoURL: inPhoto.value.trim(),
    price: Number(inPrice.value),
    city: inCity.value.trim(),
    condition: selectedCondition()
  });

  /* Append to DOM at the end */
  postsContainer.appendChild(newPost);

  /* Update master list so filtering includes this new post and preserves order */
  masterPosts.push(newPost);

  /* Extra credit: add unique city to dropdown of filter sidebar */
  maybeAddCityToDropdown(inCity.value.trim());

  /* Close and clear inputs */
  closeModal();
});

/* 7. FILTERING HELPERS */
function readSelectedConditionsFromFilters() {
  const boxes = Array.from(fCondBox.querySelectorAll('input[type="checkbox"]'));
  return boxes.filter(b => b.checked).map(b => b.value.toLowerCase());
}

function postMatchesFilters(post, filters) {
  const title = (post.querySelector('.post-title')?.textContent || '').toLowerCase();
  const price = Number(post.getAttribute('data-price'));
  const city  = (post.getAttribute('data-city') || '').toLowerCase();
  const cond  = (post.getAttribute('data-condition') || '').toLowerCase();

  if (filters.text && !title.includes(filters.text)) return false;
  if (filters.minPrice != null && !(price >= filters.minPrice)) return false;
  if (filters.maxPrice != null && !(price <= filters.maxPrice)) return false;
  if (filters.city && city !== filters.city) return false;

  // Condition checkboxes: OR within selected list, AND with other filters
  if (filters.conditions.length > 0 && !filters.conditions.includes(cond)) return false;

  return true;
}

/* 8. APPLY FILTERS */
function applyFilters() {
  const filters = {
    text: (fText.value || '').trim().toLowerCase(),
    minPrice: fMin.value.trim() ? Number(fMin.value) : null,
    maxPrice: fMax.value.trim() ? Number(fMax.value) : null,
    city: (fCity.value || '').trim().toLowerCase(),         
    conditions: readSelectedConditionsFromFilters()
  };

  // Clear current DOM 
  postsContainer.textContent = '';
  masterPosts.forEach(p => {
    if (postMatchesFilters(p, filters)) postsContainer.appendChild(p);
  });
}

/* Wire the Update button */
fBtn.addEventListener('click', applyFilters);

































