<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{{ config('app.name', 'ATELIER — Elevated Everyday Goods') }}</title>
        <meta name="description" content="Curated electronics, fashion, home living, beauty, and lifestyle essentials." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    </head>
    <body class="bg-[#F7F7F5] text-[#171717] antialiased selection:bg-[#A88965]/20 selection:text-[#171717]">
        <div id="root"></div>
    </body>
</html>
