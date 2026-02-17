const resultsDiv = document.getElementById('results');
const articleTemplate = document.getElementById('articleTemplate');

const editModal = document.getElementById("editModal");
const editGradeInput = document.getElementById("editGrade");
const editCommentInput = document.getElementById("editComment");
const cancelEditBtn = document.getElementById("cancelEdit");
const saveEditBtn = document.getElementById("saveEdit");

let currentEditingArticle = null;
let currentEditingElement = null;

document.addEventListener("DOMContentLoaded", loadMyArticles);

async function loadMyArticles() {

    resultsDiv.innerHTML = '<div class="loader"></div>';

    try {
        const response = await axios.get('/api/articles');
        const articles = response.data;

        resultsDiv.innerHTML = '';

        if (!articles || articles.length === 0) {
            resultsDiv.innerHTML = '<p>No saved articles yet.</p>';
            return;
        }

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
               currentEditingArticle = article;
               currentEditingElement = articleElement;

               editGradeInput.value = article.grade ?? 1;
               editCommentInput.value = article.comments ?? "";

               editModal.classList.remove("hidden");
           });

            resultsDiv.appendChild(clone);
        });

    } catch (error) {
        resultsDiv.innerHTML = `<p>Error loading articles: ${error.message}</p>`;
    }
}

cancelEditBtn.addEventListener("click", () => {
    editModal.classList.add("hidden");
});

saveEditBtn.addEventListener("click", async () => {

    if (!currentEditingArticle) return;

    const updatedGrade = Number(editGradeInput.value);
    const updatedComment = editCommentInput.value.trim();

    try {
        const response = await axios.put(
            `/api/articles/${currentEditingArticle.id}`,
            {
                grade: updatedGrade,
                comment: updatedComment
            }
        );

        const updatedArticle = response.data;

        // Update UI
        currentEditingElement.querySelector(".article-comments").textContent = updatedArticle.comments;
        currentEditingElement.querySelector(".article-grade").innerHTML = renderStars(updatedArticle.grade);

        editModal.classList.add("hidden");

    } catch (error) {
        alert("Update failed: " + error.message);
    }
});

function renderStars(grade) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        stars += i <= grade
            ? '<span class="filled">★</span>'
            : '<span class="empty">☆</span>';
    }
    return stars;
}