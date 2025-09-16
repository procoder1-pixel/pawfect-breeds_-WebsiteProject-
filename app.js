// app.js - Pawfect Breeds (client-side demo)
// Contains search, filters, sorting, pagination, simple auth, delivery, featured, and basic "verified" handling.

document.addEventListener('DOMContentLoaded', () => {
  const cardsContainer = document.getElementById('cards');
  const featuredArea = document.getElementById('featuredArea');
  const year = document.getElementById('year');
  year.textContent = new Date().getFullYear();

  // Data
  const dogs = [
    { id:1, name:"Labrador Retriever", breed:"labrador", price:7200, age:"3-6", gender:"male", region:"Greater Accra", traits:["family","active"], verified:true, featured:true,
      img:"https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=1200&auto=format&fit=crop", posted: '2025-06-01' },
    { id:2, name:"German Shepherd", breed:"german shepherd", price:8500, age:"6-12", gender:"female", region:"Kumasi", traits:["protective","active"], verified:true, featured:false,
      img:"https://images.unsplash.com/photo-1561037404-61cd46aa615b?q=80&w=1200&auto=format&fit=crop", posted: '2025-06-15' },
    { id:3, name:"Golden Retriever", breed:"golden retriever", price:7800, age:"3-6", gender:"male", region:"Greater Accra", traits:["family","gentle"], verified:false, featured:true,
      img:"https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=1200&auto=format&fit=crop", posted: '2025-07-02' },
    { id:4, name:"Poodle", breed:"poodle", price:9200, age:"0-3", gender:"female", region:"Tamale", traits:["hypoallergenic","smart"], verified:true, featured:false,
      img:"https://images.unsplash.com/photo-1548191265-cc70d3d45ba1?q=80&w=1200&auto=format&fit=crop", posted: '2025-05-04' },
    { id:5, name:"Siberian Husky", breed:"husky", price:6800, age:"6-12", gender:"male", region:"Takoradi", traits:["active","vocal"], verified:false, featured:false,
      img:"https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=1200&auto=format&fit=crop", posted: '2025-05-28' },
    { id:6, name:"Beagle", breed:"beagle", price:5500, age:"3-6", gender:"male", region:"Greater Accra", traits:["friendly","scent"], verified:false, featured:false,
      img:"https://images.unsplash.com/photo-1543466835-00a7907e9de1?q=80&w=1200&auto=format&fit=crop", posted: '2025-04-10' },
    { id:7, name:"Dachshund", breed:"dachshund", price:4800, age:"3-6", gender:"female", region:"Kumasi", traits:["alert","loyal"], verified:false, featured:false,
      img:"https://images.unsplash.com/photo-1548199973-6f2d7696d2f8?q=80&w=1200&auto=format&fit=crop", posted: '2025-03-20' },
    { id:8, name:"Shiba Inu", breed:"shiba inu", price:7000, age:"3-6", gender:"male", region:"Greater Accra", traits:["independent","clean"], verified:false, featured:false,
      img:"https://images.unsplash.com/photo-1543466835-2b8b6e6a5d5b?q=80&w=1200&auto=format&fit=crop", posted: '2025-02-11' },
    { id:9, name:"Rottweiler", breed:"rottweiler", price:8900, age:"6-12", gender:"male", region:"Takoradi", traits:["guardian","loyal"], verified:true, featured:false,
      img:"https://images.unsplash.com/photo-1568572933382-74d440642117?q=80&w=1200&auto=format&fit=crop", posted: '2025-01-05' },
  ];

  // Expose data for other pages (delivery etc)
  window.pb_data = dogs;

  // Pagination
  const pageSize = 6;
  let currentPage = 1;
  let currentList = [...dogs];

  function formatPrice(n){ return '₵' + n.toLocaleString(); }

  function renderFeatured(){
    const feats = dogs.filter(d => d.featured);
    if(feats.length === 0){ featuredArea.style.display = 'none'; return; }
    featuredArea.innerHTML = '<h3>Featured listings</h3><div class="grid">';
    feats.forEach(f => {
      featuredArea.innerHTML += `
        <article class="card" style="min-width:200px;max-width:260px">
          <div class="card-media"><img src="${f.img}" alt="${f.name}"><span class="badge">${formatPrice(f.price)}</span>${f.verified?'<span class="badge verified">Vet-Checked</span>':''}</div>
          <div class="card-body"><h3>${f.name}</h3><p class="muted">${f.region} • ${f.age} months</p></div>
        </article>
      `;
    });
    featuredArea.innerHTML += '</div>';
  }

  function renderCards(list, page=1){
    const start = (page-1)*pageSize;
    const pageItems = list.slice(start, start+pageSize);
    cardsContainer.innerHTML = '';
    if(pageItems.length === 0){
      cardsContainer.innerHTML = '<p class="muted">No results found.</p>';
      return;
    }
    pageItems.forEach(dog => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-media">
          <img src="${dog.img}" alt="${dog.name}">
          <span class="badge">${formatPrice(dog.price)}</span>
          ${dog.verified?'<span class="badge verified">Vet-Checked</span>':''}
        </div>
        <div class="card-body">
          <h3>${dog.name}</h3>
          <p class="muted">Breed: ${dog.breed} • Age: ${dog.age} months • Gender: ${dog.gender} • Region: ${dog.region}</p>
          <p class="price">${formatPrice(dog.price)}</p>
          <div style="display:flex;gap:.5rem;margin-top:.6rem">
            <a class="btn" href="register.html" onclick="reserveListing(${dog.id})">Reserve</a>
            <a class="btn ghost" href="breed-info.html">Breed info</a>
            <a class="btn ghost" href="contact.html">Contact Seller</a>
          </div>
        </div>
      `;
      cardsContainer.appendChild(card);
    });
  }

  // initial render
  renderFeatured();
  renderCards(currentList, currentPage);

  // Filters
  function applyFilters(){
    const breed = document.getElementById('breedFilter').value;
    const region = document.getElementById('regionFilter').value;
    const minPrice = Number(document.getElementById('minPrice').value) || 0;
    const maxPrice = Number(document.getElementById('maxPrice').value) || Infinity;
    const age = document.getElementById('ageFilter').value;
    const gender = document.getElementById('genderFilter').value;
    const traitElems = Array.from(document.querySelectorAll('.trait:checked')).map(i=>i.value);

    let filtered = dogs.filter(d => {
      const breedMatch = (breed === 'all') || d.breed.includes(breed);
      const regionMatch = (region === 'all') || d.region === region;
      const priceMatch = d.price >= minPrice && d.price <= maxPrice;
      const ageMatch = (age === 'all') || d.age === age;
      const genderMatch = (gender === 'all') || d.gender === gender;
      const traitMatch = traitElems.length === 0 || traitElems.every(t => d.traits.includes(t));
      return breedMatch && regionMatch && priceMatch && ageMatch && genderMatch && traitMatch;
    });
    currentList = filtered;
    currentPage = 1;
    renderCards(currentList, currentPage);
  }

  document.getElementById('applyFilters').addEventListener('click', applyFilters);
  document.getElementById('resetFilters').addEventListener('click', () => {
    document.getElementById('breedFilter').value = 'all';
    document.getElementById('regionFilter').value = 'all';
    document.getElementById('minPrice').value = '';
    document.getElementById('maxPrice').value = '';
    document.getElementById('ageFilter').value = 'all';
    document.getElementById('genderFilter').value = 'all';
    document.querySelectorAll('.trait').forEach(c=>c.checked=false);
    currentList = [...dogs];
    currentPage = 1;
    renderCards(currentList, currentPage);
  });

  // Search (live)
  document.getElementById('search').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    currentList = dogs.filter(d => d.name.toLowerCase().includes(q) || d.breed.toLowerCase().includes(q) || d.region.toLowerCase().includes(q));
    currentPage = 1;
    renderCards(currentList, currentPage);
  });

  // Sorting
  document.getElementById('sort').addEventListener('change', (e) => {
    const v = e.target.value;
    if(v === 'priceLow'){ currentList.sort((a,b)=>a.price-b.price); }
    else if(v === 'priceHigh'){ currentList.sort((a,b)=>b.price-a.price); }
    else if(v === 'newest'){ currentList.sort((a,b)=> new Date(b.posted) - new Date(a.posted)); }
    renderCards(currentList, currentPage);
  });

  // pagination controls
  document.getElementById('nextPage').addEventListener('click', () => {
    if((currentPage*pageSize) < currentList.length){ currentPage++; renderCards(currentList, currentPage); }
  });
  document.getElementById('prevPage').addEventListener('click', () => {
    if(currentPage > 1){ currentPage--; renderCards(currentList, currentPage); }
  });

  // Simple client-side "accounts" demo using localStorage (NOT secure)
  window.registerUser = function(user){
    const users = JSON.parse(localStorage.getItem('pb_users')||'[]');
    if(users.find(u=>u.email === user.email)) return { success:false, message:'Email already registered' };
    users.push(user);
    localStorage.setItem('pb_users', JSON.stringify(users));
    return { success:true };
  };

  window.loginUser = function(email, password){
    const users = JSON.parse(localStorage.getItem('pb_users')||'[]');
    const u = users.find(x=>x.email===email && x.password===password);
    if(u){ localStorage.setItem('pb_current', JSON.stringify(u)); return { success:true, user:u }; }
    return { success:false };
  };

  // Reserve/ask delivery helper (navigates to delivery page)
  window.reserveListing = function(id){
    sessionStorage.setItem('pb_reserve', id);
    const current = localStorage.getItem('pb_current');
    if(!current){
      alert('Please sign up or log in to reserve — you will be redirected.');
      location.href = 'register.html';
      return;
    }
    location.href = 'delivery.html';
  };

});
