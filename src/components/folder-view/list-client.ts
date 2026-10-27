import { relativeDay } from '../../lib/content/dates';
import { compareListRows, listRowMatches, type FolderListSort } from './list';

for (const node of document.querySelectorAll<HTMLTimeElement>('.entry-list time')) {
  if (node.dateTime) node.textContent = relativeDay(node.dateTime);
}

const input = document.querySelector<HTMLInputElement>('.list-search input');
const sort = document.querySelector<HTMLSelectElement>('.list-sort select');
const empty = document.querySelector<HTMLElement>('.list-empty');
if (input && sort) {
  const apply = () => {
    const query = input.value;
    let visible = 0;
    for (const list of document.querySelectorAll<HTMLElement>('.entry-list')) {
      const items = [...list.querySelectorAll<HTMLElement>(':scope > li')];
      const mode = sort.value as FolderListSort;
      items.sort((a, b) =>
        compareListRows(
          { title: a.dataset.title ?? '', updated: a.dataset.updated ?? '' },
          { title: b.dataset.title ?? '', updated: b.dataset.updated ?? '' },
          mode,
        ),
      );
      for (const item of items) {
        const show = listRowMatches(item.dataset.title ?? '', item.dataset.description ?? '', query);
        item.hidden = !show;
        if (show) visible += 1;
        list.append(item);
      }
      const group = list.closest<HTMLElement>('.entry-group');
      const shown = items.some((item) => !item.hidden);
      if (group) group.hidden = !shown;
      else list.hidden = !shown;
    }
    if (empty) empty.hidden = visible > 0;
  };
  input.addEventListener('input', apply);
  sort.addEventListener('change', apply);
}
