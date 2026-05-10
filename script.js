const defaultItemsData = [
    {
        id: 1,
        title: "Apple AirPods Pro",
        category: "Electronics",
        status: "lost",
        authorEmail: "admin@student.hkmu.edu.hk",
        date: "2026-03-18",
        location: "Library Block A, 2nd Floor",
        description: "White AirPods Pro case inside a dark blue silicone cover. Left earpiece is missing.",
        imgSrc: "https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?auto=format&fit=crop&q=80&w=600",
        comments: [
            { text: "I think I saw a blue case near the copy machine!", date: "2026-03-18 14:30", authorEmail: "admin@student.hkmu.edu.hk" }
        ]
    },
    {
        id: 2,
        title: "Blue Water Bottle",
        category: "Accessories",
        status: "found",
        authorEmail: "admin@student.hkmu.edu.hk",
        date: "2026-03-17",
        location: "Cafeteria Table 4",
        description: "Large metal Tupperware bottle, metallic blue, has a small dent on the bottom right side.",
        imgSrc: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=600",
        comments: []
    },
    {
        id: 3,
        title: "Calculus Textbook",
        category: "Books",
        status: "found",
        authorEmail: "admin@student.hkmu.edu.hk",
        date: "2026-03-15",
        location: "Lecture Hall B",
        description: "Calculus Early Transcendentals 8th Edition. The name 'John D.' is written on the inner cover.",
        imgSrc: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600",
        comments: [
            { text: "That is mine! I will contact the IT desk.", date: "2026-03-16 09:15", authorEmail: "admin@student.hkmu.edu.hk" }
        ]
    },
    {
        id: 4,
        title: "Logitech Pen",
        category: "Stationery",
        status: "lost",
        authorEmail: "admin@student.hkmu.edu.hk",
        date: "2026-03-19",
        location: "Lab Room 302",
        description: "A digital Logitech pen for iPad, silver.",
        imgSrc: "https://images.unsplash.com/photo-1585336261022-680e295ce3fe?auto=format&fit=crop&q=80&w=600",
        comments: []
    },
    {
        id: 5,
        title: "Brown Leather Wallet",
        category: "Accessories",
        status: "found",
        authorEmail: "admin@student.hkmu.edu.hk",
        date: "2026-03-18",
        location: "Main Campus Entrance",
        description: "Contains some cash and discount cards. No ID inside.",
        imgSrc: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=600",
        comments: []
    },
    {
        id: 6,
        title: "Black Nike Backpack",
        category: "Bags",
        status: "lost",
        authorEmail: "admin@student.hkmu.edu.hk",
        date: "2026-03-20",
        location: "Student Lounge",
        description: "Has a red keychain attached on the zipper.",
        imgSrc: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600",
        comments: []
    }
];

let itemsData = JSON.parse(localStorage.getItem("lostFoundData")) || defaultItemsData;

function saveData() {
    localStorage.setItem("lostFoundData", JSON.stringify(itemsData));
}

let currentItemId = null;
let currentUserEmail = localStorage.getItem("currentUserEmail") || null;
let isLoggedIn = !!currentUserEmail;
let isLoginMode = true;
let currentCategory = "All";
let currentSearchTerm = "";

document.addEventListener("DOMContentLoaded", () => {
    updateNavUI();
    renderGrid();
    setupEventListeners();
});

function updateNavUI() {
    const greeting = document.getElementById("user-greeting");
    const logoutBtn = document.getElementById("btn-logout");
    if (isLoggedIn && currentUserEmail) {
        greeting.textContent = `Hello, ${currentUserEmail.split('@')[0]}`;
        greeting.classList.remove("d-none");
        logoutBtn.classList.remove("d-none");
    } else {
        greeting.classList.add("d-none");
        logoutBtn.classList.add("d-none");
    }
}

function handleLogout() {
    currentUserEmail = null;
    isLoggedIn = false;
    localStorage.removeItem("currentUserEmail");
    updateNavUI();
    goHome();
}

function renderGrid() {
    const gridContainer = document.getElementById("items-grid");
    gridContainer.innerHTML = "";

    const filteredItems = itemsData.filter(item => {
        const matchesCategory = currentCategory === "All" || item.category === currentCategory;
        const matchesSearch = item.title.toLowerCase().includes(currentSearchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (filteredItems.length === 0) {
        gridContainer.innerHTML = "<p style='text-align:center; grid-column: 1 / -1;'>No items found.</p>";
        return;
    }

    filteredItems.forEach(item => {
        const card = document.createElement("div");
        card.className = "card";
        card.onclick = () => openDetailView(item.id);

        card.innerHTML = `
            <img src="${item.imgSrc}" alt="${item.title}" class="img-placeholder">
            <div class="card-content">
                <span class="badge ${item.status}">${item.status.toUpperCase()}</span>
                <h3>${item.title}</h3>
            </div>
        `;

        gridContainer.appendChild(card);
    });
}

function openDetailView(id) {
    const item = itemsData.find(i => i.id === id);
    if (!item) return;

    currentItemId = id;

    document.getElementById("detail-image").src = item.imgSrc;
    document.getElementById("detail-title").textContent = item.title;

    const statusBadge = document.getElementById("detail-status");
    statusBadge.textContent = item.status.toUpperCase();
    statusBadge.className = `badge ${item.status}`;

    document.getElementById("detail-date").textContent = item.date;
    document.getElementById("detail-location").textContent = item.location;
    document.getElementById("detail-desc").textContent = item.description;

    const authorActions = document.getElementById("author-actions");
    if (item.authorEmail && item.authorEmail === currentUserEmail) {
        authorActions.classList.remove("d-none");
        
        const claimBtn = document.getElementById("btn-claim");
        if (item.status === 'picked') {
            claimBtn.style.display = 'none';
        } else {
            claimBtn.style.display = 'inline-block';
            claimBtn.textContent = 'Mark as Picked';
        }
    } else {
        authorActions.classList.add("d-none");
    }

    renderComments(item.comments);

    document.getElementById("gallery-view").classList.remove("active");
    document.getElementById("gallery-view").classList.add("hidden");
    document.getElementById("detail-view").classList.remove("hidden");
    document.getElementById("detail-view").classList.add("active");
}

function renderComments(comments) {
    const commentsContainer = document.getElementById("comments-list");
    commentsContainer.innerHTML = "";

    if (comments.length === 0) {
        commentsContainer.innerHTML = "<p>No comments yet. Be the first to help!</p>";
        return;
    }

    comments.forEach((comment, index) => {
        const commentDiv = document.createElement("div");
        commentDiv.className = "comment-card";
        
        let deleteBtnHTML = "";
        // Only show delete button if it's the current user's comment
        if (currentUserEmail && comment.authorEmail === currentUserEmail) {
            deleteBtnHTML = `<button class="action-btn" style="padding: 0.2rem 0.5rem; margin-top: 0.5rem; background-color: #e74c3c; font-size: 0.8rem;" onclick="deleteComment(${index})"><i class="fa-solid fa-trash"></i> Delete Comment</button>`;
        }

        const authorName = comment.authorEmail ? comment.authorEmail.split('@')[0] : 'Anonymous';

        commentDiv.innerHTML = `
            <span class="comment-date"><i class="fa-regular fa-user"></i> ${authorName} &nbsp;|&nbsp; <i class="fa-regular fa-clock"></i> ${comment.date}</span>
            <p style="margin-top: 0.5rem;">${comment.text}</p>
            ${deleteBtnHTML}
        `;
        commentsContainer.appendChild(commentDiv);
    });
}

function handleAddComment() {
    if (!isLoggedIn || !currentUserEmail) {
        alert("Please log in to add a comment.");
        return;
    }

    const textArea = document.getElementById("new-comment-text");
    const text = textArea.value.trim();

    if (text === "" || currentItemId === null) return;

    const itemIndex = itemsData.findIndex(i => i.id === currentItemId);

    if (itemIndex > -1) {
        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
        
        itemsData[itemIndex].comments.push({
            text: text,
            date: dateStr,
            authorEmail: currentUserEmail
        });

        saveData();
        renderComments(itemsData[itemIndex].comments);
        textArea.value = "";
    }
}

function deleteComment(commentIndex) {
    if (!isLoggedIn) return;
    const itemIndex = itemsData.findIndex(i => i.id === currentItemId);
    if (itemIndex > -1) {
        const confirmDelete = confirm("Are you sure you want to delete your comment?");
        if (confirmDelete) {
            itemsData[itemIndex].comments.splice(commentIndex, 1);
            saveData();
            renderComments(itemsData[itemIndex].comments);
        }
    }
}

function markAsPicked() {
    if (!isLoggedIn) return;
    const itemIndex = itemsData.findIndex(i => i.id === currentItemId);
    if (itemIndex > -1 && itemsData[itemIndex].authorEmail === currentUserEmail) {
        itemsData[itemIndex].status = "picked";
        saveData();
        openDetailView(currentItemId);
    }
}

function deleteItem() {
    if (!isLoggedIn) return;
    const itemIndex = itemsData.findIndex(i => i.id === currentItemId);
    
    if (itemIndex > -1 && itemsData[itemIndex].authorEmail === currentUserEmail) {
        const confirmDelete = confirm("Are you sure you want to delete this specific report entirely?");
        if (confirmDelete) {
            itemsData = itemsData.filter(i => i.id !== currentItemId);
            saveData();
            goHome();
        }
    }
}

function goHome() {
    document.querySelectorAll('.view').forEach(v => {
        v.classList.remove("active");
        v.classList.add("hidden");
    });
    
    // Everyone can view home now, don't force them back to login unless they want to
    document.getElementById("gallery-view").classList.remove("hidden");
    document.getElementById("gallery-view").classList.add("active");
    renderGrid();
    
    currentItemId = null;
}

function showUploadView() {
    if (!isLoggedIn) {
        alert("Please log in first before reporting an item!");
        document.querySelectorAll('.view').forEach(v => {
            v.classList.remove("active");
            v.classList.add("hidden");
        });
        document.getElementById("auth-view").classList.remove("hidden");
        document.getElementById("auth-view").classList.add("active");
        return;
    }
    document.querySelectorAll('.view').forEach(v => {
        v.classList.remove("active");
        v.classList.add("hidden");
    });

    document.getElementById("upload-view").classList.remove("hidden");
    document.getElementById("upload-view").classList.add("active");
}

function handleUploadSubmit(e) {
    e.preventDefault();

    const type = document.getElementById("item-type").value;
    const category = document.getElementById("item-category").value;
    const title = document.getElementById("item-title").value.trim();
    const date = document.getElementById("item-date").value;
    const location = document.getElementById("item-location").value.trim();
    const desc = document.getElementById("item-desc").value.trim();
    let imgUrl = document.getElementById("item-img").value.trim();

    if (!imgUrl) {
        imgUrl = "https://images.unsplash.com/photo-1544813545-4827233fc5ce?auto=format&fit=crop&q=80&w=600";
    }

    const newItemId = itemsData.length > 0 ? Math.max(...itemsData.map(i => i.id)) + 1 : 1;

    itemsData.unshift({
        id: newItemId,
        title: title,
        category: category,
        status: type,
        authorEmail: currentUserEmail,
        date: date,
        location: location,
        description: desc,
        imgSrc: imgUrl,
        comments: []
    });

    saveData();
    renderGrid();
    document.getElementById("upload-form").reset();
    alert("Your item has been reported successfully!");
    goHome();
}

function handleSearch(e) {
    currentSearchTerm = e.target.value.trim();
    renderGrid();
}

function handleFilter(e) {
    if (!e.target.classList.contains("filter-btn")) return;
    
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    
    currentCategory = e.target.getAttribute('data-category');
    renderGrid();
}

function setupEventListeners() {
    document.getElementById("btn-home").addEventListener("click", goHome);
    document.getElementById("btn-back").addEventListener("click", goHome);
    document.getElementById("btn-submit-comment").addEventListener("click", handleAddComment);
    document.getElementById("btn-add").addEventListener("click", showUploadView);
    document.getElementById("btn-claim").addEventListener("click", markAsPicked);
    document.getElementById("btn-delete").addEventListener("click", deleteItem);
    document.getElementById("btn-logout").addEventListener("click", handleLogout);
    
    const searchInput = document.getElementById("search-input");
    if (searchInput) searchInput.addEventListener("input", handleSearch);

    const filterContainer = document.querySelector(".filters");
    if (filterContainer) filterContainer.addEventListener("click", handleFilter);

    const uploadForm = document.getElementById("upload-form");
    if (uploadForm) {
        uploadForm.addEventListener("submit", handleUploadSubmit);
    }

    const authForm = document.getElementById("auth-form");
    if (authForm) {
        authForm.addEventListener("submit", handleAuth);
    }

    const authToggle = document.getElementById("auth-toggle-link");
    if (authToggle) {
        authToggle.addEventListener("click", toggleAuthMode);
    }
}

function toggleAuthMode(e) {
    if (e) e.preventDefault();
    isLoginMode = !isLoginMode;
    const title = document.getElementById("auth-title");
    const submitBtn = document.getElementById("btn-auth-submit");
    const toggleText = document.getElementById("auth-toggle-text");
    const toggleLink = document.getElementById("auth-toggle-link");

    if (isLoginMode) {
        title.textContent = "Student Login";
        submitBtn.textContent = "Log In";
        toggleText.textContent = "Don't have an account?";
        toggleLink.textContent = "Sign Up";
    } else {
        title.textContent = "Student Sign Up";
        submitBtn.textContent = "Sign Up";
        toggleText.textContent = "Already have an account?";
        toggleLink.textContent = "Log In";
    }
}

function handleAuth(e) {
    e.preventDefault();
    const emailStr = document.getElementById("student-email").value.trim();
    const passwordStr = document.getElementById("student-password").value.trim();

    if (emailStr && passwordStr) {
        if (!emailStr.includes("@")) {
            alert("Please enter a valid student email address.");
            return;
        }

        currentUserEmail = emailStr;
        localStorage.setItem("currentUserEmail", currentUserEmail);
        isLoggedIn = true;
        updateNavUI();

        document.getElementById("auth-view").classList.remove("active");
        document.getElementById("auth-view").classList.add("hidden");
        document.getElementById("gallery-view").classList.remove("hidden");
        document.getElementById("gallery-view").classList.add("active");
        
        // Ensure inputs are cleared
        document.getElementById("student-email").value = "";
        document.getElementById("student-password").value = "";
    }
}






