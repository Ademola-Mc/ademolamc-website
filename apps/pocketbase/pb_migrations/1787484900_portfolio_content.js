/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const users = app.findCollectionByNameOrId('users');

  const blog = new Collection({
    name: 'blog_posts',
    type: 'base',
    listRule: '',
    viewRule: '',
    fields: [
      { name: 'title', type: 'text', required: true, max: 300 },
      { name: 'excerpt', type: 'text', max: 1000 },
      { name: 'content', type: 'text', max: 50000 },
      { name: 'category', type: 'text', max: 100 },
      { name: 'author', type: 'text', max: 150 },
      { name: 'image_url', type: 'text', max: 500 },
      { name: 'published_at', type: 'date' },
      { name: 'created', type: 'autodate', onCreate: true },
      { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
    ],
  });
  app.save(blog);

  const comments = new Collection({
    name: 'comments',
    type: 'base',
    listRule: '',
    viewRule: '',
    createRule: '@request.auth.id != "" && user = @request.auth.id',
    updateRule: 'user = @request.auth.id',
    deleteRule: 'user = @request.auth.id',
    fields: [
      { name: 'post', type: 'relation', required: true, collectionId: blog.id, cascadeDelete: true, maxSelect: 1 },
      { name: 'user', type: 'relation', required: true, collectionId: users.id, cascadeDelete: true, maxSelect: 1 },
      { name: 'content', type: 'text', required: true, max: 5000 },
      { name: 'created', type: 'autodate', onCreate: true },
      { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
    ],
  });
  app.save(comments);

  const projectCollections = [
    'cybersecurity_projects',
    'website_design_projects',
    'graphic_design_projects',
    'youtube_projects',
    'app_projects',
  ];

  projectCollections.forEach((name) => {
    const c = new Collection({
      name,
      type: 'base',
      listRule: '',
      viewRule: '',
      fields: [
        { name: 'title', type: 'text', required: true, max: 300 },
        { name: 'description', type: 'text', max: 5000 },
        { name: 'category', type: 'text', max: 100 },
        { name: 'image_url', type: 'text', max: 500 },
        { name: 'project_url', type: 'text', max: 500 },
        { name: 'github_url', type: 'text', max: 500 },
        { name: 'video_url', type: 'text', max: 500 },
        { name: 'tags', type: 'text', max: 500 },
        { name: 'created', type: 'autodate', onCreate: true },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    });
    app.save(c);
  });
}, (app) => {
  [
    'comments',
    'blog_posts',
    'cybersecurity_projects',
    'website_design_projects',
    'graphic_design_projects',
    'youtube_projects',
    'app_projects',
  ].forEach((name) => {
    try {
      app.delete(app.findCollectionByNameOrId(name));
    } catch (e) {
      // already removed
    }
  });
});
