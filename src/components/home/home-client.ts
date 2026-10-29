import { editedWhen } from './shelf';

for (const node of document.querySelectorAll<HTMLTimeElement>('.recent-list time')) {
  if (!node.dateTime) continue;
  node.textContent = editedWhen(node.dateTime);
}
