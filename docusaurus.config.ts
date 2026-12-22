import type { PrismTheme } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

// Used in both themes: the brand keeps the terminal surface dark.
const terminal: PrismTheme = {
    plain: {
        color: "var(--terminal-ink)",
        backgroundColor: "var(--terminal-surface)",
    },
    styles: [
        {
            types: ["comment", "prolog", "doctype", "cdata"],
            style: { color: "var(--terminal-comment)" },
        },
        {
            types: ["punctuation", "operator"],
            style: { color: "var(--terminal-muted)" },
        },
        {
            types: [
                "keyword",
                "builtin",
                "function",
                "class-name",
                "tag",
                "selector",
                "property",
                "attr-name",
                "key",
            ],
            style: { color: "var(--terminal-keyword)" },
        },
        {
            types: [
                "string",
                "char",
                "attr-value",
                "template-string",
                "regex",
                "number",
                "boolean",
                "constant",
            ],
            style: { color: "var(--terminal-string)" },
        },
    ],
};

const config: Config = {
    title: "JS Recon",
    tagline: "Reverse-engineer the modern web",
    favicon: "img/favicon.ico",

    // Future flags, see https://docusaurus.io/docs/docs/api/docusaurus-config#future
    future: {
        v4: true, // Improve compatibility with the upcoming Docusaurus v4
    },

    // Set the production url of your site here
    url: "https://js-recon.io",
    // Set the /<baseUrl>/ pathname under which your site is served
    // For GitHub pages deployment, it is often '/<projectName>/'
    baseUrl: "/",

    // GitHub pages deployment config.
    // If you aren't using GitHub pages, you don't need these.
    // organizationName: 'facebook', // Usually your GitHub org/user name.
    // projectName: 'docusaurus', // Usually your repo name.

    onBrokenLinks: "throw",
    onBrokenMarkdownLinks: "warn",

    // Even if you don't use internationalization, you can use this field to set
    // useful metadata like html lang. For example, if your site is Chinese, you
    // may want to replace "en" with "zh-Hans".
    i18n: {
        defaultLocale: "en",
        locales: ["en"],
    },

    presets: [
        [
            "@docusaurus/preset-classic",
            {
                docs: {
                    sidebarPath: "./sidebars.ts",
                    // Please change this to your repo.
                    // Remove this to remove the "edit this page" links.
                    editUrl:
                        "https://github.com/js-recon/js-recon-docs/edit/main/",

                    lastVersion: "2.0.1",
                },
                theme: {
                    customCss: "./src/css/custom.css",
                },
            } satisfies Preset.Options,
        ],
    ],

    plugins: [
        [
            "@docusaurus/plugin-content-docs",
            {
                id: "benchmarks",
                path: "benchmarks",
                routeBasePath: "benchmarks",
                sidebarPath: "./sidebars-benchmarks.ts",
                editUrl: "https://github.com/js-recon/js-recon-docs/edit/main/",
            },
        ],
    ],

    headTags: [
        {
            // Hide a dismissed research bar before first paint (see src/theme/AnnouncementBar)
            tagName: "script",
            attributes: {},
            innerHTML:
                'try{localStorage.getItem("jsr.research-bar.dismissed")==="true"&&document.documentElement.setAttribute("data-jsr-research-dismissed","true")}catch(e){}',
        },
    ],

    themeConfig: {
        // Replace with your project's social card
        image: "img/social-card.jpg",
        announcementBar: {
            id: "js-recon-v2",
            content:
                '<a class="jsr-announce" href="https://x.com/ss0x00/status/2112753230966882529" target="_blank" rel="noopener noreferrer"><span class="jsr-announce__pill">New</span><span class="jsr-announce__text">JS Recon v2 is here</span><span class="jsr-announce__cta">See what\'s new <span aria-hidden="true">→</span></span></a>',
            isCloseable: true,
        },
        navbar: {
            title: "JS Recon",
            logo: {
                alt: "JS Recon Logo",
                src: "img/js-recon-icon-light.png",
                srcDark: "img/js-recon-icon-dark.png",
            },
            items: [
                {
                    type: "docSidebar",
                    sidebarId: "docsSidebar",
                    position: "left",
                    label: "Docs",
                },
                {
                    type: "docSidebar",
                    sidebarId: "guidesSidebar",
                    position: "left",
                    label: "Guides",
                },
                {
                    type: "docSidebar",
                    docsPluginId: "benchmarks",
                    sidebarId: "benchmarksSidebar",
                    position: "left",
                    label: "Benchmarks",
                },
                {
                    href: "/research",
                    label: "Research",
                },
                {
                    href: "/labs",
                    label: "Labs",
                },
                {
                    href: "/remediation",
                    label: "Remediation",
                },
                {
                    href: "/contributing",
                    label: "Contributing",
                },
                {
                    type: "docsVersionDropdown",
                    position: "right",
                },
            ],
        },
        footer: {
            style: "light",
            links: [
                {
                    title: "Docs",
                    items: [
                        {
                            label: "Installation",
                            to: "/docs/docs/installation",
                        },
                        {
                            label: "Modules",
                            to: "/docs/category/modules",
                        },
                    ],
                },
                {
                    title: "Tool",
                    items: [
                        {
                            label: "GitHub",
                            href: "https://github.com/js-recon/js-recon",
                        },
                        {
                            label: "npm",
                            href: "https://www.npmjs.com/package/@js-recon/js-recon",
                        },
                        {
                            label: "Docker Hub",
                            href: "https://github.com/js-recon/js-recon/pkgs/container/js-recon",
                        },
                        {
                            label: "GitHub Container Registry",
                            href: "https://github.com/js-recon/js-recon/pkgs/container/js-recon",
                        },
                    ],
                },
                // {
                //   title: 'Community',
                //   items: [
                //     {
                //       label: 'Stack Overflow',
                //       href: 'https://stackoverflow.com/questions/tagged/docusaurus',
                //     },
                //     {
                //       label: 'Discord',
                //       href: 'https://discordapp.com/invite/docusaurus',
                //     },
                //     {
                //       label: 'X',
                //       href: 'https://x.com/docusaurus',
                //     },
                //   ],
                // },
                {
                    title: "More",
                    items: [
                        {
                            label: "Black Hills Information Security",
                            href: "https://www.blackhillsinfosec.com",
                        },
                        {
                            label: "Shriyans Sudhi (@shriyanss/@ss0x00)",
                            href: "https://ss0x00.com",
                        },
                        {
                            label: "This site is open source",
                            href: "https://github.com/js-recon/js-recon-docs",
                        },
                    ],
                },
            ],
            copyright: `Copyright © ${new Date().getFullYear()} Shriyans Sudhi. Built with Docusaurus.`,
        },
        colorMode: {
            defaultMode: "dark",
            disableSwitch: false,
            respectPrefersColorScheme: false,
        },
        prism: {
            theme: terminal,
            darkTheme: terminal,
            additionalLanguages: ["bash", "hcl"],
        },
    } satisfies Preset.ThemeConfig,
};

export default config;
