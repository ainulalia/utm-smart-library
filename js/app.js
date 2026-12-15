const SAMPLE_BOOKS = [
  {id:'utm-001',title:'Introduction to Computer Science',author:'Peter J. Denning',isbn:'9780131103627',category:'Computer Science',publisher:'Pearson',year:2022,floor:'Level 3',section:'Science & Technology',shelf:'B-12',status:'Available',cover:1},
  {id:'utm-002',title:'The Design of Everyday Things',author:'Don Norman',isbn:'9780465050659',category:'Design',publisher:'Basic Books',year:2013,floor:'Level 2',section:'Design & Innovation',shelf:'D-04',status:'Available',cover:2},
  {id:'utm-003',title:'Clean Code',author:'Robert C. Martin',isbn:'9780132350884',category:'Software Engineering',publisher:'Prentice Hall',year:2008,floor:'Level 3',section:'Computing',shelf:'C-08',status:'Borrowed',cover:3},
  {id:'utm-004',title:'Data Science from Scratch',author:'Joel Grus',isbn:'9781492041139',category:'Data Science',publisher:"O'Reilly Media",year:2019,floor:'Level 3',section:'Science & Technology',shelf:'B-16',status:'Available',cover:4},
  {id:'utm-005',title:'Thinking, Fast and Slow',author:'Daniel Kahneman',isbn:'9780374533557',category:'Psychology',publisher:'Farrar, Straus and Giroux',year:2011,floor:'Level 2',section:'Social Sciences',shelf:'A-09',status:'Reference only',cover:5},
  {id:'utm-006',title:'Artificial Intelligence: A Modern Approach',author:'Stuart Russell & Peter Norvig',isbn:'9780134610993',category:'Artificial Intelligence',publisher:'Pearson',year:2021,floor:'Level 3',section:'Computing',shelf:'C-14',status:'Available',cover:6},
  {id:'utm-007',title:'Design Thinking for Strategic Innovation',author:'Idris Mootee',isbn:'9781118620120',category:'Design Thinking',publisher:'Wiley',year:2013,floor:'Level 2',section:'Design & Innovation',shelf:'D-07',status:'Borrowed',cover:2},
  {id:'utm-008',title:'Fundamentals of Database Systems',author:'Ramez Elmasri & Shamkant Navathe',isbn:'9780133970777',category:'Database Systems',publisher:'Pearson',year:2016,floor:'Level 3',section:'Computing',shelf:'C-03',status:'Available',cover:1},
  {id:'utm-009',title:'The Pragmatic Programmer',author:'David Thomas & Andrew Hunt',isbn:'9780135957059',category:'Programming',publisher:'Addison-Wesley',year:2019,floor:'Level 3',section:'Computing',shelf:'C-11',status:'Available',cover:3}
];
const STORAGE_KEY = 'utmSmartLibraryBooks_v1';
let books = [];
let activeFilter = 'all';
const $ = id => document.getElementById(id);

function loadBooks(){
  try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); books = Array.isArray(saved) ? saved : SAMPLE_BOOKS.map(b=>({...b})); }
  catch { books = SAMPLE_BOOKS.map(b=>({...b})); }
}
function saveBooks(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(books)); updateAdminStats(); }
function escapeHTML(value=''){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function statusClass(status){return status==='Available'?'available':status==='Borrowed'?'borrowed':'reference';}
function coverMarkup(book,large=false){const title=escapeHTML(book.title);return `<div class="${large?'detail-cover':'cover'} cover-${Number(book.cover)||1}"><span>${title.length>58?title.slice(0,55)+'…':title}</span><small>${escapeHTML(book.category||'LIBRARY COLLECTION').toUpperCase()}</small></div>`;}
function renderBooks(list=books){
  const query = $('searchInput').value.trim().toLowerCase();
  const filtered = list.filter(book=>{
    const matchesFilter=activeFilter==='all'||book.status===activeFilter;
    const haystack=[book.title,book.author,book.isbn,book.category,book.publisher].join(' ').toLowerCase();
    return matchesFilter && (!query||haystack.includes(query));
  });
  $('bookGrid').innerHTML=filtered.map(book=>`<article class="book-card" data-book-id="${escapeHTML(book.id)}" tabindex="0" role="button" aria-label="View ${escapeHTML(book.title)} details">${coverMarkup(book)}<div class="book-info"><div class="book-category">${escapeHTML(book.category)}</div><h3>${escapeHTML(book.title)}</h3><div class="book-author">by ${escapeHTML(book.author)}</div><span class="status ${statusClass(book.status)}">${escapeHTML(book.status)}</span><div class="book-location">⌖ &nbsp;${escapeHTML(book.floor)} · ${escapeHTML(book.shelf)}</div></div></article>`).join('');
  $('emptyState').classList.toggle('hidden',filtered.length!==0);
  $('bookGrid').classList.toggle('hidden',filtered.length===0);
  $('resultsCount').textContent=`${filtered.length} ${filtered.length===1?'book':'books'} found`;
  $('catalogueTotal').textContent=`${books.length} sample titles`;
}
function updateAdminStats(){ $('adminBookCount').textContent=books.length; $('adminAvailableCount').textContent=books.filter(b=>b.status==='Available').length; $('adminBorrowedCount').textContent=books.filter(b=>b.status==='Borrowed').length; }
function showToast(message){const toast=$('toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2600);}
function openModal(id){$(id).classList.remove('hidden');document.body.style.overflow='hidden';}
function closeModal(id){$(id).classList.add('hidden');if(!document.querySelector('.modal-backdrop:not(.hidden)'))document.body.style.overflow='';}
function findBookByIsbn(code){const normalized=String(code).replace(/[^0-9X]/gi,'');return books.find(b=>String(b.isbn).replace(/[^0-9X]/gi,'')===normalized);}
function showBookDetails(book){
  if(!book)return;
  $('bookModalContent').innerHTML=`<div class="modal-eyebrow">BOOK RECORD · ${escapeHTML(book.category)}</div><div class="book-detail-layout">${coverMarkup(book,true)}<div><h2 class="detail-title" id="modalBookTitle">${escapeHTML(book.title)}</h2><div class="detail-author">by ${escapeHTML(book.author)}</div><span class="status ${statusClass(book.status)}">${escapeHTML(book.status)}</span><div class="detail-meta"><div><span>ISBN</span><b>${escapeHTML(book.isbn)}</b></div><div><span>Publisher</span><b>${escapeHTML(book.publisher||'Not listed')}</b></div><div><span>Published</span><b>${escapeHTML(book.year||'Not listed')}</b></div><div><span>Category</span><b>${escapeHTML(book.category)}</b></div></div></div></div><div class="location-box"><h4>⌖ &nbsp;BOOK LOCATION</h4><div class="location-parts"><div><span>FLOOR</span><b>${escapeHTML(book.floor)}</b></div><div><span>SECTION</span><b>${escapeHTML(book.section)}</b></div><div><span>SHELF</span><b>${escapeHTML(book.shelf)}</b></div></div></div>`;
  openModal('bookModal');
}
function openBookForm(book=null){$('bookForm').reset();$('editId').value=book?.id||'';$('adminModalTitle').textContent=book?'Edit book details':'Add a new book';if(book){$('bookTitle').value=book.title;$('bookAuthor').value=book.author;$('bookIsbn').value=book.isbn;$('bookCategory').value=book.category;$('bookPublisher').value=book.publisher||'';$('bookFloor').value=book.floor;$('bookSection').value=book.section;$('bookShelf').value=book.shelf;$('bookYear').value=book.year||'';$('bookStatus').value=book.status;}openModal('adminModal');}
function renderManageList(){ $('manageList').innerHTML=books.map(b=>`<div class="manage-row"><div class="manage-row-info"><b>${escapeHTML(b.title)}</b><span>${escapeHTML(b.isbn)} · ${escapeHTML(b.floor)} · ${escapeHTML(b.shelf)}</span></div><button class="mini-action" data-edit="${escapeHTML(b.id)}">Edit</button><button class="mini-action delete" data-delete="${escapeHTML(b.id)}">Delete</button></div>`).join('')||'<p class="scanner-hint">No book records yet.</p>'; }
function handleBarcodeResult(code){
  const book=findBookByIsbn(code);
  if(book){closeModal('scannerModal');showBookDetails(book);showToast('Book found in the sample catalogue.');}
  else {$('scanFeedback').textContent=`Barcode detected: ${code}. No matching record in this sample catalogue. Add the book in Librarian → Add a new book.`;}
}

window.addEventListener('DOMContentLoaded',()=>{
  try {
  loadBooks();renderBooks();updateAdminStats();
  $('searchInput').addEventListener('input',()=>renderBooks());
  $('searchInput').addEventListener('keydown',e=>{if(e.key==='Enter')renderBooks();});
  $('searchBtn').addEventListener('click',()=>renderBooks());
  $('clearSearch').addEventListener('click',()=>{$('searchInput').value='';renderBooks();$('searchInput').focus();});
  $('resetSearch').addEventListener('click',()=>{$('searchInput').value='';activeFilter='all';document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('active',c.dataset.filter==='all'));renderBooks();});
  document.querySelectorAll('.filter-chip').forEach(chip=>chip.addEventListener('click',()=>{activeFilter=chip.dataset.filter;document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('active',c===chip));renderBooks();}));
  $('bookGrid').addEventListener('click',e=>{const card=e.target.closest('[data-book-id]');if(card)showBookDetails(books.find(b=>b.id===card.dataset.bookId));});
  $('bookGrid').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const card=e.target.closest('[data-book-id]');if(card){e.preventDefault();showBookDetails(books.find(b=>b.id===card.dataset.bookId));}}});
  ['heroScanBtn','searchScanBtn','bannerScanBtn'].forEach(id=>$(id).addEventListener('click',()=>{openModal('scannerModal');if(window.prepareScanner)window.prepareScanner();}));
  $('addBookBtn').addEventListener('click',()=>openBookForm());
  $('manageBooksBtn').addEventListener('click',()=>{renderManageList();openModal('manageModal');});
  $('bookForm').addEventListener('submit',e=>{e.preventDefault();const id=$('editId').value||`custom-${Date.now()}`;const isbn=$('bookIsbn').value.trim();if(books.some(b=>b.isbn===isbn&&b.id!==id)){showToast('That ISBN is already in the catalogue.');return;}const previous=books.find(b=>b.id===id);const record={id,title:$('bookTitle').value.trim(),author:$('bookAuthor').value.trim(),isbn,category:$('bookCategory').value.trim(),publisher:$('bookPublisher').value.trim(),year:$('bookYear').value?Number($('bookYear').value):'',floor:$('bookFloor').value.trim(),section:$('bookSection').value.trim(),shelf:$('bookShelf').value.trim(),status:$('bookStatus').value,cover:previous?.cover||((books.length%6)+1)};if(previous)books=books.map(b=>b.id===id?record:b);else books.unshift(record);saveBooks();renderBooks();closeModal('adminModal');showToast(previous?'Book record updated.':'New book added to this browser.');});
  $('manageList').addEventListener('click',e=>{const edit=e.target.dataset.edit;const del=e.target.dataset.delete;if(edit){const book=books.find(b=>b.id===edit);closeModal('manageModal');openBookForm(book);}if(del){const book=books.find(b=>b.id===del);if(book&&confirm(`Delete “${book.title}” from this browser's sample catalogue?`)){books=books.filter(b=>b.id!==del);saveBooks();renderBooks();renderManageList();showToast('Book record deleted.');}}});
  document.querySelectorAll('[data-close]').forEach(btn=>btn.addEventListener('click',()=>closeModal(btn.dataset.close)));
  document.querySelectorAll('.modal-backdrop').forEach(backdrop=>backdrop.addEventListener('click',e=>{if(e.target===backdrop)closeModal(backdrop.id);}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(m=>closeModal(m.id));});
  $('mobileMenuBtn').addEventListener('click',()=>$('mainNav').classList.toggle('open'));
  document.querySelectorAll('.nav-link').forEach(link=>link.addEventListener('click',()=>{$('mainNav').classList.remove('open');document.querySelectorAll('.nav-link').forEach(a=>a.classList.remove('active'));link.classList.add('active');}));
  } catch (error) {
    console.error('UTM Smart Library initialization failed:', error);
    const count = document.getElementById('resultsCount');
    if (count) count.textContent = 'The website could not start. Please refresh and check the JavaScript files.';
    const toast = document.getElementById('toast');
    if (toast) { toast.textContent = 'Website setup error. Check js/app.js and js/scanner.js are uploaded.'; toast.classList.add('show'); }
  }
});
window.handleBarcodeResult=handleBarcodeResult;
