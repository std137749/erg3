const resultsDiv = document.getElementById('results');
const articleTemplate = document.getElementById('articleTemplate');

const modal = document.getElementById('saveModal');
const modalTitle = document.getElementById('modalTitle');
const cancelBtn = document.getElementById('cancelSave');
const confirmBtn = document.getElementById('confirmSave');

const categorySelect = document.getElementById('categorySelect');
const commentsInput = document.getElementById('commentsInput');
const starButtons = document.querySelectorAll('#gradeStars .star');

let selectedGrade = 1;
let editingArticle = null;
let editingElement = null;

/* =========================
   INITIAL LOAD
========================= */

document.addEventListener("DOMContentLoaded", async () => {
    await loadCategories();
    await loadMyArticles();
});

/* =========================
   LOAD CATEGORIES
========================= */

async function loadCategories() {
    try {
        const response = await axios.get('/api/categories');
        const categories = response.data;

        categorySelect.innerHTML = '<option value="">Select category</option>';

        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.title;
            categorySelect.appendChild(option);
        });

    } catch (error) {
        console.error("Error loading categories:", error);
    }
}

/* =========================
   LOAD ARTICLES
========================= */

async function loadMyArticles() {

    try {
        const response = await axios.get('/api/articles');
        const articles = response.data;

        resultsDiv.innerHTML = '';

        articles.forEach(article => {

            const clone = articleTemplate.content.cloneNode(true);
            const articleElement = clone.querySelector('.article');

            clone.querySelector('.article-title').textContent = article.title;
            clone.querySelector('.article-snippet').textContent = article.snippet;
            clone.querySelector('.article-comments').textContent = article.comments ?? '';
            clone.querySelector('.article-grade').innerHTML = renderStars(article.grade ?? 0);
            clone.querySelector('.article-category').textContent = article.category?.title ?? '';

            const editBtn = clone.querySelector(".edit-button");

            editBtn.addEventListener("click", () => {
                editingArticle = article;
                editingElement = articleElement;

                modalTitle.textContent = "Edit Article";
                confirmBtn.textContent = "Update";

                commentsInput.value = article.comments ?? '';
                selectedGrade = article.grade ?? 1;
                updateStarDisplay();

                // 🔥 Pre-select current category
                if (article.category) {
                    categorySelect.value = article.category.id;
                }

                modal.classList.remove('hidden');
            });

            resultsDiv.appendChild(clone);
        });

    } catch (error) {
        resultsDiv.innerHTML = `<p>Error loading articles: ${error.message}</p>`;
    }
}

/* =========================
   UPDATE ARTICLE
========================= */

confirmBtn.addEventListener('click', async () => {

    if (!editingArticle) return;

    const updatedComment = commentsInput.value.trim();
    const updatedGrade = selectedGrade;
    const updatedCategoryId = categorySelect.value;

    if (!updatedCategoryId) {
        alert("Please select a category.");
        return;
    }

    try {
        const response = await axios.put(
            `/api/articles/${editingArticle.id}`,
            {
                grade: updatedGrade,
                comment: updatedComment,
                categoryId: Number(updatedCategoryId)
            }
        );

        const updated = response.data;

        editingArticle.grade = updated.grade;
        editingArticle.comments = updated.comments;
        editingArticle.category = updated.category;

        // Update UI instantly
        editingElement.querySelector('.article-comments').textContent = updated.comments;
        editingElement.querySelector('.article-grade').innerHTML = renderStars(updated.grade);
        editingElement.querySelector('.article-category').textContent = updated.category?.title ?? '';

        closeModal();

    } catch (error) {
        alert("Update failed: " + error.message);
    }
});

/* =========================
   MODAL CLOSE
========================= */

cancelBtn.addEventListener('click', closeModal);
window.addEventListener('click', e => { if (e.target === modal) closeModal(); });

function closeModal() {
    modal.classList.add('hidden');
    editingArticle = null;
    editingElement = null;
}

/* =========================
   STAR LOGIC
========================= */

starButtons.forEach(star => {
    star.addEventListener('click', () => {
        selectedGrade = parseInt(star.dataset.value);
        updateStarDisplay();
    });
});

function updateStarDisplay() {
    starButtons.forEach(star =>
        star.classList.toggle('selected', parseInt(star.dataset.value) <= selectedGrade)
    );
}

function renderStars(grade) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        stars += i <= grade
            ? '<span class="filled">★</span>'
            : '<span class="empty">☆</span>';
    }
    return stars;
}