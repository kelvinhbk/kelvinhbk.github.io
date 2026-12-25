'use strict';

// 零文章兜底：hexo-pagination 3.x 在 0 篇文章时算出 0 页，首页与归档页都不会产出（根路径 404）。
// 这里在无文章时补一个空列表首页和空归档页；一旦有文章，hexo-generator-index / archive 正常接管，本脚本不产出任何路由。

hexo.extend.generator.register('empty-site-fallback', function (locals) {
  if (locals.posts.length > 0) return [];

  const config = this.config;
  const indexBase = config.index_generator.path || '';

  const pageData = {
    posts: locals.posts,
    current: 1,
    total: 1,
    prev: 0,
    next: 0,
    per_page: config.index_generator.per_page,
  };

  return [
    {
      path: indexBase + 'index.html',
      layout: ['index', 'archive'],
      data: Object.assign({ __index: true, path: indexBase }, pageData),
    },
    {
      path: config.archive_dir + '/index.html',
      layout: ['archive', 'index'],
      data: Object.assign({ archive: true, path: config.archive_dir + '/' }, pageData),
    },
    // 侧栏作者卡的“标签 / 分类”统计链接固定存在，零文章时这两个页面也要能打开
    {
      path: config.tag_dir + '/index.html',
      layout: ['page', 'archive', 'index'],
      data: Object.assign({ title: '标签', path: config.tag_dir + '/' }, pageData),
    },
    {
      path: config.category_dir + '/index.html',
      layout: ['page', 'archive', 'index'],
      data: Object.assign({ title: '分类', path: config.category_dir + '/' }, pageData),
    },
  ];
});
