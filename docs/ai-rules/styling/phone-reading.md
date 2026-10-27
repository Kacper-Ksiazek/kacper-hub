# Phone reading

A note has to stay comfortable on a phone. The width to check is about 393px, an iPhone 16. Below 760px, `src/styles/global.css` already makes `.shell` one column and turns `.sidebar` into a drawer opened by `.nav-toggle`. New layout keeps that. Text stays inside the viewport, with no horizontal scroll. Do not add a second phone breakpoint for one component when 760px already covers it.

## Good

```css
@media (max-width: 760px) {
  .shell {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: fixed;
    transform: translateX(-105%);
  }
}
```

## Bad

```css
.entry {
  width: 960px;
}
```
