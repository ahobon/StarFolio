export function renderNotFoundPage(container: HTMLElement): void {
  container.classList.add("error-page");
  container.innerHTML = "<h1>404 : error exemple</h1>";
}
