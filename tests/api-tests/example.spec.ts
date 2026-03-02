import { test, expect } from "@playwright/test";

let authToken: string;

test.beforeAll('run beforeAll hook', async ({ request }) => {
  const tokenResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/users/login",
    {
      data: {
        user: {
          email: "testaqapwuser@test.com",
          password: "welocme123",
        },
      },
    }
  );
  expect(tokenResponse.status()).toBe(200);
  const tokenJSON = await tokenResponse.json();

  authToken = 'Token ' + tokenJSON.user.token;
})

test("get tags", async ({ request }) => {
  const tagsResponse = await request.get(
    "https://conduit-api.bondaracademy.com/api/tags"
  );
  expect(tagsResponse.status()).toBe(200);
  const tagsJSON = await tagsResponse.json();
  expect(tagsJSON).toBeDefined();

  expect(tagsJSON.tags.length).toBeGreaterThan(0);
});

test("get all articles", async ({ request }) => {
  const articlesResponse = await request.get(
    "https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0"
  );
  expect(articlesResponse.status()).toBe(200);
  const articlesJSON = await articlesResponse.json();
  expect(articlesJSON).toBeDefined();

  expect(articlesJSON.articles.length).toBeGreaterThan(0);
});

test("create and delete article", async ({ request }) => {
  const createArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles",
    {
      headers: {
        Authorization: authToken,
      },
      data: {
        article: {
          title: "test 5",
          description: "pwapitest",
          body: "arfhbadfhaaadr",
          tagList: ["test"],
        },
      },
    }
  );

  expect(createArticleResponse.status()).toBe(201);
  const createArticleJSON = await createArticleResponse.json();

  expect(createArticleJSON.article.title).toBe("test 5");
  const slugArticleId = createArticleJSON.article.slug;

  const articlesResponse = await request.get(
    "https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0", {
      headers: {
        Authorization: authToken,
      },
    }
  );
  expect(articlesResponse.status()).toBe(200);
  const articlesJSON = await articlesResponse.json();
  expect(articlesJSON.articles[0].title).toBe("test 5");

  const deleteArticleResponse = await request.delete(
    `https://conduit-api.bondaracademy.com/api/articles/${slugArticleId}`,
    {
      headers: {
        Authorization: `Token ${authToken}`,
      },
    }
  );
  expect(deleteArticleResponse.status()).toBe(204);
});

test("create update and delete article", async ({ request }) => {
  const createArticleResponse = await request.post(
    "https://conduit-api.bondaracademy.com/api/articles",
    {
      headers: {
        Authorization: authToken,
      },
      data: {
        article: {
          title: "test new article",
          description: "pwapitest",
          body: "arfhbadfhaaadr",
          tagList: ["test"],
        },
      },
    }
  );

  expect(createArticleResponse.status()).toBe(201);
  const createArticleJSON = await createArticleResponse.json();

  expect(createArticleJSON.article.title).toBe("test new article");
  const slugArticleId = createArticleJSON.article.slug;

  const articlesResponse = await request.get(
    "https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0", {
      headers: {
        Authorization: authToken,
      },
    }
  );
  expect(articlesResponse.status()).toBe(200);
  const articlesJSON = await articlesResponse.json();
  expect(articlesJSON.articles[0].title).toBe("test new article");

  const updateArticleResponse = await request.put(
    `https://conduit-api.bondaracademy.com/api/articles/${slugArticleId}`,
    {
      headers: {
        Authorization: `Token ${authToken}`,
      },
      data: {
        article: {
          title: "test updated article",
          description: "pwapitest",
          body: "arfhbadfhaaadr",
          tagList: ["test"],
        },
      },
    }
  );
  expect(updateArticleResponse.status()).toBe(200);
  const updateArticleJSON = await updateArticleResponse.json();
  const newSlugArticleId = updateArticleJSON.article.slug;
  expect(updateArticleJSON.article.title).toBe("test updated article");

  const deleteArticleResponse = await request.delete(
    `https://conduit-api.bondaracademy.com/api/articles/${newSlugArticleId}`,
    {
      headers: {
        Authorization: authToken,
      },
    }
  );
  expect(deleteArticleResponse.status()).toBe(204);
});
