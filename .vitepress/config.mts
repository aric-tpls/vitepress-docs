import { defineConfig, loadEnv, type DefaultTheme } from "vitepress";
import { generateSidebar } from "vitepress-sidebar";
import { VitePWA } from "vite-plugin-pwa";
import { pwaConfig } from "./pwa.config";

// vitepress-sidebar strips scanStartPath from generated links, but the real
// routes keep that segment. Restore the prefix on every link.
function prefixItems(items: DefaultTheme.SidebarItem[], base: string): DefaultTheme.SidebarItem[] {
  return items.map((item) => ({
    ...item,
    ...(item.link ? { link: base + item.link } : {}),
    ...(item.items ? { items: prefixItems(item.items, base) } : {}),
  }));
}

function withBase(sidebar: DefaultTheme.Sidebar, base: string): DefaultTheme.Sidebar {
  if (Array.isArray(sidebar)) return prefixItems(sidebar, base);
  const out: DefaultTheme.SidebarMulti = {};
  for (const [key, value] of Object.entries(sidebar)) {
    out[key] = Array.isArray(value)
      ? prefixItems(value, base)
      : { ...value, items: prefixItems(value.items, base) };
  }
  return out;
}

// 使用 VitePress 的 loadEnv 加载环境变量
// mode: '' 会加载 .env 文件（只加载 VITE_ 开头的变量）
const env = loadEnv("", process.cwd());

export default defineConfig({
  srcDir: "./src",
  base: env.VITE_BASE_URL || "/",
  lastUpdated: true,
  head: [
    ["link", { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }],
  ],
  title: "[[.site_title]]",
  description: "[[.description]]",
  outDir: "./dist",
  vite: {
    plugins: [VitePWA(pwaConfig)],
  },
  locales: {
    root: {
      label: "简体中文",
      lang: "zh-CN",
      title: "[[.site_title]]",
      description: "[[.description]]",
      themeConfig: {
        logo: "/favicon.svg",
        lastUpdated: {
          text: "更新时间",
        },
        docFooter: {
          prev: "上一页",
          next: "下一页",
        },
        outline: {
          label: "大纲",
          level: [2, 3],
        },
        nav: [
          { text: "首页", link: "/" },
          { text: "组件", link: "/posts/components/index.md" },
          { text: "Utils", link: "/posts/utils/index.md" },
          { text: "规范", link: "/posts/standard/index.md" },
          { text: "事故", link: "/posts/incidents/index.md" },
        ],
        sidebar: {
          "/posts/": withBase(generateSidebar({
            documentRootPath: "src",
            scanStartPath: "/posts",
            collapsed: false,
            capitalizeFirst: true,
            useTitleFromFileHeading: true,
            useTitleFromFrontmatter: true,
            hyphenToSpace: true,
            excludePattern: ["README.md"],
            debugPrint: false,
          }), "/posts/"),
        },
        search: {
          provider: "local",
          options: {
            translations: {
              button: {
                buttonText: "搜索",
                buttonAriaLabel: "搜索文档",
              },
              modal: {
                noResultsText: "无法找到相关结果",
                resetButtonTitle: "清除查询条件",
                footer: {
                  selectText: "选择",
                  navigateText: "切换",
                  closeText: "关闭",
                },
              },
            },
          },
        },
        socialLinks: [
          { icon: "github", link: "https://github.com/[[.github_username]]" },
        ],
        footer: {
          message: "基于 MIT 许可发布",
          copyright: "Copyright © 2019-present [[.author_name]]",
        },
      },
    },
    en: {
      label: "English",
      lang: "en",
      title: "[[.site_title]]",
      description: "[[.description]]",
      themeConfig: {
        logo: "/favicon.svg",
        lastUpdated: {
          text: "Last updated",
        },
        docFooter: {
          prev: "Previous",
          next: "Next",
        },
        outline: {
          label: "On this page",
          level: [2, 3],
        },
        nav: [
          { text: "Home", link: "/en/" },
          { text: "Components", link: "/en/posts/components/index.md" },
          { text: "Utils", link: "/en/posts/utils/index.md" },
          { text: "Standard", link: "/en/posts/standard/index.md" },
          { text: "Incidents", link: "/en/posts/incidents/index.md" },
        ],
        sidebar: withBase(generateSidebar({
          documentRootPath: "src/en",
          scanStartPath: "/posts",
          collapsed: false,
          capitalizeFirst: true,
          useTitleFromFileHeading: true,
          useTitleFromFrontmatter: true,
          hyphenToSpace: true,
          excludePattern: ["README.md"],
          debugPrint: false,
        }), "/en/posts/"),
        search: {
          provider: "local",
          options: {
            translations: {
              button: {
                buttonText: "Search",
                buttonAriaLabel: "Search documentation",
              },
              modal: {
                noResultsText: "No results for",
                resetButtonTitle: "Reset search",
                footer: {
                  selectText: "to select",
                  navigateText: "to navigate",
                  closeText: "to close",
                },
              },
            },
          },
        },
        socialLinks: [
          { icon: "github", link: "https://github.com/[[.github_username]]" },
        ],
        footer: {
          message: "Released under the MIT License.",
          copyright: "Copyright © 2019-present [[.author_name]]",
        },
      },
    },
  },
});
