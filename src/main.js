const API_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ2cGF1ZGN5aHRzdXB3YnljcmdmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2NjgyMzEsImV4cCI6MjA5NTI0NDIzMX0.f7TDduc2qdcXGzEYXq-4reg0ouy3aJLTAQBhRSyZHwU";
const API_URL = "https://bvpaudcyhtsupwbycrgf.supabase.co/rest/v1/articles";
// udostępnianie prywatnego klucza API w kodzie źródłowym (w dodatku na stornie klienta) jest bardzo złym pomysłem
// laboratorium tego wymaga, ale w prawdziwym projekcie byłby to błąd kardynalny

import dayjs from "dayjs";

async function fetchArticles(order) {
  const res = await fetch(`${API_URL}?order=${order}`, {
    method: "GET",
    headers: {
      apikey: API_KEY,
    },
  });

  if (!res.ok) {
    console.log(`http error, status: ${res.status}`);
    return;
  }

  try {
    const data = await res.json();
    return data;
  } catch (err) {
    console.log(`error parsing json: ${err.message}`);
  }
}

const articlesContainer = document.getElementById("articles-table-body");
const articleOrder = ["title", "subtitle", "author", "created_at", "content"];

function addArticleToTable(article) {
  const row = document.createElement("tr");
  articleOrder.forEach((key) => {
    if (key === "created_at") {
      const cell = document.createElement("td");
      cell.textContent = dayjs(article[key]).format("YYYY-MM-DD");
      row.appendChild(cell);
      return;
    }

    const cell = document.createElement("td");
    cell.textContent = article[key];
    row.appendChild(cell);
  });
  articlesContainer.appendChild(row);
}

async function fetchAndDisplayArticles(order) {
  const data = await fetchArticles(order);
  articlesContainer.innerHTML = "";
  data.forEach((article) => {
    addArticleToTable(article);
  });
}

const fetchArticlesForm = document.getElementById("fetch-articles-form");
fetchArticlesForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const order = fetchArticlesForm["article-order-select"].value;

  fetchAndDisplayArticles(order);
});

async function submitArticle(title, subtitle, author, date, content) {
  const bodyData = {
    title,
    subtitle,
    author,
    content,
  };

  if (date !== "") {
    bodyData.created_at = date;
  }

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      apikey: API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(bodyData),
  });

  if (!res.ok) {
    console.log(`http error, status: ${res.status}`);
    return false;
  }

  return true;
}

const addArticleForm = document.getElementById("add-article-form");
addArticleForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = addArticleForm["article-form-title"].value;
  const subtitle = addArticleForm["article-form-subtitle"].value;
  const author = addArticleForm["article-form-author"].value;
  const date = addArticleForm["article-form-date"].value;
  const content = addArticleForm["article-form-content"].value;

  if (title === "" || subtitle === "" || author === "" || content === "") {
    alert("Prosze wypełnić wszystkie pola");
    return;
  }

  const dateObj = new Date(date);
  let dateParsed = "";
  if (!isNaN(dateObj.getTime())) {
    dateParsed = dateObj.toISOString();
  }

  const res = await submitArticle(title, subtitle, author, dateParsed, content);
  if (res) {
    alert("Artykuł został dodany pomyślnie");
    addArticleForm.reset();
    window.location.reload();
  } else {
    alert("Nie udało się dodać artykułu");
  }
});

window.addEventListener("load", () => {
  fetchAndDisplayArticles("created_at.asc");
});
