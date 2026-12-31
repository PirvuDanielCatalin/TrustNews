const axios = require("axios");
const { parseHTML } = require("linkedom");

// NOTE: The CSS selectors below target the BBC site layout as it was in 2021.
// If the site is redesigned, update these selectors.
const HOME_PAGE_SELECTOR =
  "a.gs-c-promo-heading.gs-o-faux-block-link__overlay-link.gel-pica-bold.nw-o-link-split__anchor";
const ARTICLE_CONTENT_SELECTOR =
  "div.ssrcss-uf6wea-RichTextComponentWrapper.e1xue1i87";

async function fetchHtml(url) {
  const response = await axios.get(url, {
    headers: { "User-Agent": "Mozilla/5.0 (TrustNews integrity pipeline)" },
    timeout: 30000,
  });
  return response.data;
}

/**
 * Scrapes a random article from the BBC technology page.
 *
 * @returns {Promise<[string, string]>} [title, content]
 */
async function ScrapeBBC() {
  const endpoint = "https://www.bbc.com";

  try {
    // Extract article links from the front page
    const frontPage = await fetchHtml(
      "https://www.bbc.com/news/technology"
    );
    const front = parseHTML(frontPage);

    const news = front.document
      .querySelectorAll(HOME_PAGE_SELECTOR)
      .map(function (a) {
        return [a.textContent, a.getAttribute("href")];
      });

    if (!news || news.length === 0) {
      throw new Error(
        "BBC front page returned no articles; selectors may be out of date."
      );
    }

    // Choose a random article
    const chosen_news = news[Math.floor(Math.random() * news.length)];
    const article_url =
      chosen_news[1][0] === "/" ? endpoint + chosen_news[1] : chosen_news[1];

    // Extract the article body
    const articleHtml = await fetchHtml(article_url);
    const article = parseHTML(articleHtml);
    const paragraphs = [...article.document.querySelectorAll(ARTICLE_CONTENT_SELECTOR)].map(
      function (el) {
        return el.textContent;
      }
    );

    if (!paragraphs || paragraphs.length === 0) {
      throw new Error(
        "Could not extract article content from " +
          article_url +
          "; content selector may be out of date."
      );
    }

    const title = chosen_news[0];
    const content = paragraphs.join("\n\n");

    return [title, content];
  } catch (error) {
    console.error("> Scraper error: " + error.message);
    throw error;
  }
}

module.exports = { ScrapeBBC };
