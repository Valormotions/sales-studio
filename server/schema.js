// Single source of truth for everything editable in the admin panel.
// The admin UI renders its forms from this file (GET /api/admin/schema),
// and the API only ever reads/writes the tables + columns whitelisted here.

export const LINK_LOCATIONS = [
  { value: 'header', label: 'Header navigation' },
  { value: 'footer_services', label: 'Footer — Services column' },
  { value: 'footer_company', label: 'Footer — Company column' },
  { value: 'footer_resources', label: 'Footer — Resources column' },
  { value: 'social', label: 'Footer — Social links' },
  { value: 'legal', label: 'Footer — Legal links (bottom bar)' },
];

export const collections = {
  links: {
    table: 'links',
    label: 'Navigation & links',
    singular: 'Link',
    description: 'Header menu, footer columns, social and legal links. Use "#book" as a URL to open the Book-a-call form.',
    orderBy: 'location ASC, sort_order ASC, id ASC',
    listColumns: ['label', 'location', 'url', 'is_active'],
    fields: [
      { name: 'label', label: 'Label', type: 'text', required: true },
      { name: 'url', label: 'URL', type: 'text', required: true, help: 'e.g. #how-it-works, /blog, https://… or #book' },
      { name: 'location', label: 'Where it shows', type: 'select', options: LINK_LOCATIONS, default: 'header' },
      { name: 'open_new_tab', label: 'Open in new tab', type: 'boolean', default: 0 },
      { name: 'sort_order', label: 'Sort order', type: 'number', default: 0 },
      { name: 'is_active', label: 'Visible', type: 'boolean', default: 1 },
    ],
  },

  client_logos: {
    table: 'client_logos',
    label: 'Client logos',
    singular: 'Logo',
    description: 'The logo strip under the hero. SVG or transparent PNG works best.',
    orderBy: 'sort_order ASC, id ASC',
    listColumns: ['logo_url', 'name', 'is_active'],
    fields: [
      { name: 'name', label: 'Company name', type: 'text', required: true },
      { name: 'logo_url', label: 'Logo image', type: 'image', required: true },
      { name: 'website_url', label: 'Website (optional)', type: 'text' },
      { name: 'sort_order', label: 'Sort order', type: 'number', default: 0 },
      { name: 'is_active', label: 'Visible', type: 'boolean', default: 1 },
    ],
  },

  features: {
    table: 'features',
    label: 'How it works (steps)',
    singular: 'Step',
    description:
      'The step panels. "Visual style" picks which card is drawn: Pipeline (lead card), Outreach (chat card) or Ads (photo + campaign card). Accent colours are solid fill + stroke.',
    orderBy: 'sort_order ASC, id ASC',
    listColumns: ['step_label', 'title', 'visual_type', 'is_active'],
    fields: [
      { name: 'step_label', label: 'Step tag', type: 'text', default: 'Step 1' },
      { name: 'title', label: 'Title', type: 'textarea', rows: 2, required: true, help: 'Press Enter for a line break.' },
      { name: 'body', label: 'Description', type: 'textarea', rows: 3 },
      { name: 'anchor_id', label: 'Anchor ID (optional)', type: 'text', help: 'Lets links like #pipeline scroll here.' },
      {
        name: 'visual_type', label: 'Visual style', type: 'select', default: 'pipeline',
        options: [
          { value: 'pipeline', label: 'Pipeline — lead card + stats' },
          { value: 'outreach', label: 'Outreach — chat card' },
          { value: 'ads', label: 'Ads — photo + campaign card' },
        ],
      },
      {
        name: 'layout', label: 'Layout', type: 'select', default: 'visual_left',
        options: [
          { value: 'visual_left', label: 'Visual left, text right' },
          { value: 'visual_right', label: 'Text left, visual right' },
        ],
      },
      { name: 'accent_fill', label: 'Accent fill colour', type: 'color', default: '#BFF3DF' },
      { name: 'accent_stroke', label: 'Accent stroke colour', type: 'color', default: '#8EE3C3' },
      { name: 'image_url', label: 'Main image', type: 'image', help: 'Pipeline: lead photo. Ads: large photo. Outreach: not used.' },
      { name: 'avatar_urls', label: 'Avatar images', type: 'imagelist', help: 'One image URL per line (stacked avatars).' },
      { name: 'avatar_more', label: 'Avatar counter', type: 'text', help: 'e.g. +4 (Pipeline only)' },
      { name: 'card_badge', label: 'Card badge', type: 'text', help: 'Pipeline: rating line. Ads: "LIVE" chip.' },
      { name: 'card_title', label: 'Card title', type: 'text', help: 'Pipeline: lead name. Ads: creator name.' },
      { name: 'card_subtitle', label: 'Card subtitle', type: 'text', help: 'Pipeline: role/company. Ads: campaign name.' },
      { name: 'card_meta', label: 'Card meta line', type: 'text', help: 'Pipeline: company details. Ads: spend / ROAS.' },
      { name: 'chat_text', label: 'Chat message', type: 'textarea', rows: 2, help: 'Outreach card message.' },
      { name: 'chip_text', label: 'Small chip', type: 'text', help: 'Outreach: chip inside the chat card. Ads: header of the orange card.' },
      { name: 'pill_text', label: 'Status pill', type: 'text', help: 'Outreach: pill under the chat. Ads: "Running on" label.' },
      { name: 'button_text', label: 'Button label', type: 'text', help: 'Pipeline: "Add lead". Outreach: "Talk". Ads: photo button.' },
      { name: 'platforms', label: 'Platforms', type: 'text', help: 'Comma separated, e.g. Meta, TikTok, Instagram (Ads only).' },
      { name: 'stat1_value', label: 'Stat 1 value', type: 'text' },
      { name: 'stat1_label', label: 'Stat 1 label', type: 'text' },
      { name: 'stat2_value', label: 'Stat 2 value', type: 'text' },
      { name: 'stat2_label', label: 'Stat 2 label', type: 'text' },
      { name: 'sort_order', label: 'Sort order', type: 'number', default: 0 },
      { name: 'is_active', label: 'Visible', type: 'boolean', default: 1 },
    ],
  },

  stats: {
    table: 'stats',
    label: 'Results numbers',
    singular: 'Number',
    description: 'The numbers list in the Results section.',
    orderBy: 'sort_order ASC, id ASC',
    listColumns: ['value', 'label', 'icon', 'is_active'],
    fields: [
      { name: 'value', label: 'Value', type: 'text', required: true, help: 'e.g. $48M' },
      { name: 'label', label: 'Caption', type: 'text', required: true },
      {
        name: 'icon', label: 'Icon', type: 'select', default: 'chart',
        options: ['chart', 'play', 'trend', 'users', 'target', 'bolt', 'calendar', 'dollar'].map((v) => ({ value: v, label: v })),
      },
      { name: 'tint_fill', label: 'Icon fill', type: 'color', default: '#E3F7EE' },
      { name: 'tint_stroke', label: 'Icon colour', type: 'color', default: '#2BB673' },
      { name: 'sort_order', label: 'Sort order', type: 'number', default: 0 },
      { name: 'is_active', label: 'Visible', type: 'boolean', default: 1 },
    ],
  },

  blog_posts: {
    table: 'blog_posts',
    label: 'Blog posts',
    singular: 'Post',
    description: 'Write the body in plain text. Use "## " for headings, "- " for bullet points and **text** for bold.',
    orderBy: 'published_at DESC, id DESC',
    listColumns: ['image_url', 'title', 'published_at', 'is_published'],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'text', help: 'Leave blank to generate from the title.' },
      { name: 'excerpt', label: 'Short summary', type: 'textarea', rows: 2 },
      { name: 'image_url', label: 'Cover image', type: 'image' },
      { name: 'category', label: 'Category', type: 'text' },
      { name: 'author', label: 'Author', type: 'text' },
      { name: 'published_at', label: 'Publish date', type: 'date' },
      { name: 'read_time', label: 'Read time', type: 'text', default: '4 min read' },
      { name: 'content', label: 'Body', type: 'textarea', rows: 16 },
      { name: 'is_published', label: 'Published', type: 'boolean', default: 1 },
    ],
  },

  leads: {
    table: 'leads',
    label: 'Leads',
    singular: 'Lead',
    description: 'Everyone who used the hero chat or the Book-a-call form.',
    orderBy: 'created_at DESC, id DESC',
    listColumns: ['name', 'email', 'company', 'source', 'status', 'created_at'],
    allowCreate: true,
    fields: [
      { name: 'name', label: 'Name', type: 'text' },
      { name: 'email', label: 'Email', type: 'text', required: true },
      { name: 'company', label: 'Company', type: 'text' },
      { name: 'website', label: 'Website', type: 'text' },
      { name: 'funding_stage', label: 'Funding stage', type: 'text' },
      { name: 'budget', label: 'Monthly budget', type: 'text' },
      { name: 'message', label: 'Message', type: 'textarea', rows: 4 },
      { name: 'source', label: 'Source', type: 'text', default: 'admin' },
      {
        name: 'status', label: 'Status', type: 'select', default: 'new',
        options: ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost'].map((v) => ({ value: v, label: v })),
      },
      { name: 'notes', label: 'Internal notes', type: 'textarea', rows: 4 },
      { name: 'created_at', label: 'Received', type: 'datetime', readOnly: true },
    ],
  },
};

// Settings groups — the order the admin shows them in.
export const settingGroups = [
  { key: 'brand', label: 'Brand & SEO' },
  { key: 'theme', label: 'Colours & font' },
  { key: 'nav', label: 'Header' },
  { key: 'hero', label: 'Hero' },
  { key: 'features', label: 'Steps intro' },
  { key: 'results', label: 'Results' },
  { key: 'blog', label: 'Blog section' },
  { key: 'cta', label: 'Final call-to-action' },
  { key: 'booking', label: 'Book-a-call form' },
  { key: 'footer', label: 'Footer' },
];

export function getCollection(name) {
  return Object.prototype.hasOwnProperty.call(collections, name) ? collections[name] : null;
}
