'use strict';

const data = window.portfolio;
const sections = [
  ['career', '工作经历'],
  ['projects', '项目案例'],
  ['kol', 'KOL资源'],
  ['artists', '明星资源'],
  ['about', '关于我'],
  ['contact', '联系方式'],
];
const labels = Object.fromEntries(sections);
const projectsById = new Map(data.projects.map(project => [project.id, project]));
const view = document.querySelector('#content');
const tabs = document.querySelector('#tabs');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function icon(id, size = 24) {
  const image = element('img');
  image.src = './assets/icons/' + id + '.png';
  image.alt = '';
  image.width = size;
  image.height = size;
  return image;
}

function link(path, text, className) {
  const anchor = element('a', text, className);
  anchor.href = '#' + path;
  return anchor;
}

function pathTo(project) {
  return 'projects/' + encodeURIComponent(project.id);
}

function projectLink(project) {
  return link(pathTo(project), project.title);
}

function currentRoute() {
  const [page, id] = location.hash.slice(1).split('/');
  if (!Object.hasOwn(labels, page)) return ['projects', ''];
  try {
    return [page, decodeURIComponent(id || '')];
  } catch {
    return [page, ''];
  }
}

function header(title, subtitle) {
  const node = element('header', null, 'sheet-header');
  node.append(element('h2', title));
  if (subtitle) node.append(element('p', subtitle));
  return node;
}

function results(items) {
  const list = element('dl', null, 'metrics');
  for (const item of items) {
    const panel = element('div', null, 'metric sunken-panel');
    const value = element('dd', item.value + (item.unit || ''));
    if (item.value.length > 7) value.classList.add('metric-compact');
    panel.append(element('dt', item.label), value);
    if (item.note) panel.prepend(element('dd', item.note, 'metric-note'));
    list.append(panel);
  }
  return list;
}

function directory(project) {
  const sidebar = element('nav', null, 'directory');
  sidebar.setAttribute('aria-label', '项目目录');
  const heading = element('div', null, 'directory-heading');
  heading.append(icon('projects', 26), element('strong', '项目目录'));
  sidebar.append(heading);
  const tree = element('ul', null, 'tree');
  for (const category of data.categories) {
    const items = data.projects.filter(item => item.category === category);
    const branch = element('li');
    const selected = project?.category === category;
    const folder = link(items.length ? pathTo(items[0]) : 'projects', null, selected ? 'active-folder' : '');
    folder.append(element('span', null, 'folder-icon'), element('span', category), element('span', items.length, 'count'));
    branch.append(folder);
    if (selected) {
      const files = element('ul');
      for (const item of items) {
        const row = element('li');
        const file = link(pathTo(item));
        file.append(element('span', null, 'file-icon'), element('span', item.title));
        if (item.id === project.id) file.setAttribute('aria-current', 'page');
        row.append(file);
        files.append(row);
      }
      branch.append(files);
    }
    tree.append(branch);
  }
  sidebar.append(tree);
  return sidebar;
}

function caseSection(title, body) {
  const section = element('section', null, 'case-block');
  section.append(element('h3', title), ...body);
  return section;
}

function caseStudy(project, sheet) {
  if (!project) {
    sheet.append(header('项目案例'));
    return;
  }
  sheet.append(header(project.title, [project.category, project.role].filter(Boolean).join('　｜　')));
  const figures = project.metrics || [];
  const outcomes = figures.length ? results(figures) : element('p', '项目成果待补充。', 'pending');
  const summary = project.summary?.length
    ? project.summary.map(paragraph => element('p', paragraph))
    : [element('p', '项目介绍待补充。', 'pending')];
  const outcomeContent = [outcomes];
  if (project.milestone) outcomeContent.push(element('p', project.milestone, 'case-milestone sunken-panel'));
  if (project.metricNote) outcomeContent.push(element('p', project.metricNote, 'resource-note'));
  sheet.append(caseSection('01｜项目成果', outcomeContent), caseSection('02｜项目介绍', summary));
}

function career(sheet) {
  sheet.append(header('工作经历'));
  const timeline = element('ol', null, 'timeline');
  for (const job of data.jobs) {
    const entry = element('li');
    entry.append(element('span', job.period, 'period'), element('h3', job.company), element('p', job.role));
    const related = data.projects.filter(project => project.job === job.id);
    if (related.length) {
      const group = element('p', null, 'related');
      group.append('关联项目　', ...related.map(projectLink));
      entry.append(group);
    }
    timeline.append(entry);
  }
  sheet.append(timeline);
}

function kol(sheet) {
  sheet.append(
    header('KOL资源'),
    results([{ label: '总触达粉丝量（累计未去重）', value: data.kol.reach }]),
    element('h3', '各地区累计建联', 'resource-heading'),
    results(data.kol.regions.map(region => ({ label: region.name, value: region.count }))),
    element('p', data.kol.notice, 'resource-note'),
  );
}

function artists(sheet) {
  sheet.append(header('明星资源'));
  const names = element('div', null, 'panel-list');
  const panel = element('fieldset');
  const list = element('ul', null, 'profile-items');
  list.append(...data.artists.map(name => element('li', name)));
  panel.append(element('legend', '艺人档案'), list, element('p', data.artistNote));
  names.append(panel);
  sheet.append(names, element('h3', '音乐创作资源', 'resource-heading'), results(data.musicResources));
}

function about(sheet) {
  sheet.append(header(data.profile.name, data.profile.intro));
  const panels = element('div', null, 'panel-list');
  const groups = [
    ['directions', '职业方向'],
    ['education', '教育背景'],
    ['skills', '专业技能'],
    ['interests', '兴趣爱好'],
    ['recent', '近期项目与学习'],
  ];
  for (const [key, title] of groups) {
    const field = element('fieldset');
    const list = element('ul', null, 'profile-items');
    list.append(...data.profile[key].map(item => element('li', item)));
    field.append(element('legend', title), list);
    if (key === 'skills') field.append(element('p', data.profile.skillNote));
    panels.append(field);
  }
  sheet.append(panels);
}

function contact(sheet) {
  sheet.append(header('联系方式', data.contact.invitation.join(' · ')));
  const panels = element('div', null, 'panel-list');
  for (const [key, label] of [['email', '电子邮箱'], ['wechat', '微信号']]) {
    const value = data.contact[key];
    const field = element('fieldset');
    field.append(element('legend', label), element('p', value || '待补充', 'contact-value'));
    if (value) {
      const row = element('div', null, 'contact-actions');
      const copy = element('button', '点击复制');
      const status = element('span');
      status.setAttribute('role', 'status');
      copy.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(value);
          status.textContent = '已复制。';
        } catch {
          status.textContent = '请选中联系方式并手动复制。';
        }
      });
      row.append(copy);
      row.append(status);
      field.append(row);
    }
    panels.append(field);
  }
  sheet.append(panels);
}

const renderSection = { career, kol, artists, about, contact };
const shortcuts = new Map();
const tabButtons = new Map();
for (const [page, label] of sections) {
  const shortcut = link(page, null, 'shortcut');
  shortcut.append(icon(page, 40), element('span', label));
  document.querySelector('#shortcuts').append(shortcut);
  shortcuts.set(page, shortcut);

  const tab = link(page, label);
  const item = element('li');
  item.setAttribute('role', 'presentation');
  tab.id = 'tab-' + page;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', 'content');
  item.append(tab);
  tabs.append(item);
  tabButtons.set(page, tab);
}

tabs.addEventListener('keydown', event => {
  const index = [...tabButtons.values()].indexOf(event.target);
  if (index < 0) return;
  const last = sections.length - 1;
  const destination = {
    ArrowLeft: index === 0 ? last : index - 1,
    ArrowRight: index === last ? 0 : index + 1,
    Home: 0,
    End: last,
  }[event.key];
  if (destination == null) return;
  event.preventDefault();
  const [page] = sections[destination];
  tabButtons.get(page).focus();
  location.hash = page;
});

function render() {
  const [page, id] = currentRoute();
  const isProjects = page === 'projects';
  const project = isProjects ? projectsById.get(id) || data.projects[0] : null;
  const workspace = element('div', null, 'sunken-panel workspace' + (isProjects ? '' : ' single'));
  const sheet = element('article', null, 'sheet');
  const previousLink = document.activeElement?.closest('.tree a');
  for (const [key, tab] of tabButtons) {
    tab.setAttribute('aria-selected', String(key === page));
    tab.parentElement.setAttribute('aria-selected', String(key === page));
    tab.tabIndex = key === page ? 0 : -1;
    if (key === page) shortcuts.get(key).setAttribute('aria-current', 'page');
    else shortcuts.get(key).removeAttribute('aria-current');
  }
  document.querySelector('#window-title').textContent = labels[page];
  document.querySelector('#address').replaceChildren(icon(page, 17),
    element('span', project ? labels[page] + ' › ' + project.category : labels[page]));
  document.querySelector('#status').textContent = isProjects
    ? data.categories.length + ' 个分类　·　' + data.projects.length + ' 个项目'
    : labels[page];
  document.title = (project?.title || labels[page]) + '｜龚芷希 求职作品集';

  if (isProjects) {
    workspace.append(directory(project));
    caseStudy(project, sheet);
  } else {
    renderSection[page](sheet);
  }
  workspace.append(sheet);
  view.setAttribute('role', 'tabpanel');
  view.dataset.route = project ? pathTo(project) : page;
  view.setAttribute('aria-labelledby', 'tab-' + page);
  view.tabIndex = 0;
  view.replaceChildren(workspace);
  if (previousLink) view.querySelector('.tree a[aria-current="page"]')?.focus({ preventScroll: true });
}

window.addEventListener('hashchange', render);
render();
