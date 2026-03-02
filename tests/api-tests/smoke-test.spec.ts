import { expect } from "../../utils/custom-expect";
import { test } from "../../utils/fixtures";
import articleRequestPayload from '../../request-objects/POST-article.json';
import { faker } from '@faker-js/faker';
import { getNewRandomArticle } from "../../utils/data-generator";

test('Get articles', async ({ api }) => {
    const limit = 10;
    const response = await api
        .path('/articles')
        .params({
            limit,
            offset: 0
        })
        .getRequest(200);

    await expect(response).shouldMatchSchema('articles', 'GET_articles', true)
    expect(response.articles.length).shouldBeLessThanOrEqual(limit);
    expect(response.articlesCount).toBeGreaterThanOrEqual(response.articles.length);

    const slugs = response.articles.map((a: { slug: string }) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const article of response.articles) {
        expect(article.slug.length).toBeGreaterThan(0);
        expect(article.title.length).toBeGreaterThan(0);
        expect(article.favoritesCount).toBeGreaterThanOrEqual(0);
        expect(new Date(article.createdAt).getTime()).toBeLessThanOrEqual(new Date(article.updatedAt).getTime());
    }
});

test('Get tags', async ({ api }) => {
    const response = await api
        .path('/tags')
        .getRequest(200);

    await expect(response).shouldMatchSchema('tags', 'GET_tags', true)
    expect(response.tags.length).toBeGreaterThan(0);
})

test('Create and delete article', async ({ api }) => {
    const articleRequest = await getNewRandomArticle();
    const createArticleResponse = await api
        .path('/articles')
        .body(articleRequest)
        .postRequest(201);

    await expect(createArticleResponse).shouldMatchSchema('articles', 'POST_articles', true)
    expect(createArticleResponse.article.title).toBe(articleRequest.article.title);
    const slugArticleId = createArticleResponse.article.slug;

    const articleResponse = await api
        .path('/articles')
        .params({ limit: 10, offset: 0 })
        .getRequest(200);

    await expect(articleResponse).shouldMatchSchema('articles', 'GET_articles', true)
    expect(articleResponse.articles[0].title).toBe(articleRequest.article.title);

    const deleteArticleResponse = await api
        .path(`/articles/${slugArticleId}`)
        .deleteRequest(204)

    const articleResponseTwo = await api
        .path('/articles')
        .params({ limit: 10, offset: 0 })
        .getRequest(200);

    await expect(articleResponseTwo).shouldMatchSchema('articles', 'GET_articles', true)
    expect(articleResponseTwo.articles[0].title).not.toBe("test 5");
})

test('Create, Update and delete article', async ({ api }) => {
    const articleTitle = faker.lorem.sentence(5);
    const articleRequest = JSON.parse(JSON.stringify(articleRequestPayload));
    articleRequest.article.title = articleTitle;
    const createArticleResponse = await api
        .path('/articles')
        .body(articleRequest)
        .postRequest(201);

    await expect(createArticleResponse).shouldMatchSchema('articles', 'POST_articles', true)
    expect(createArticleResponse.article.title).toBe(articleTitle);
    const slugArticleId = createArticleResponse.article.slug;

    const articleTitleTwo = faker.lorem.sentence(5);
    articleRequest.article.title = articleTitleTwo;
    const updateArticleResponse = await api
        .path(`/articles/${slugArticleId}`)
        .body(articleRequest)
        .putRequest(200);

    await expect(updateArticleResponse).shouldMatchSchema('articles', 'PUT_articles', true)
    expect(updateArticleResponse.article.title).toBe(articleTitleTwo);
    const newSlugArticleId = updateArticleResponse.article.slug;

    const articleResponse = await api
        .path('/articles')
        .params({ limit: 10, offset: 0 })
        .getRequest(200);

    await expect(articleResponse).shouldMatchSchema('articles', 'GET_articles', true)
    expect(articleResponse.articles[0].title).toBe(articleTitleTwo);

    await api
        .path(`/articles/${newSlugArticleId}`)
        .deleteRequest(204)

    const articleResponseTwo = await api
        .path('/articles')
        .params({ limit: 10, offset: 0 })
        .getRequest(200);

    await expect(articleResponseTwo).shouldMatchSchema('articles', 'GET_articles', true)
    expect(articleResponseTwo.articles[0].title).not.toBe("test updated article");
})