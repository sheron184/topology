# Map Middleware

This middleware script allows you to fetch and Save maps in local file system.

## Installation

npm install 

## Start

node map-middleware.js 4000 

## Init Map 

Post : http://localhost:4000/maps/Demo

body: {"data":{"map":{"demo":{"nodes":[{"id":"1","type":"default","data":{"label":"Node 1"},"position":{"x":100,"y":100}},{"id":"2","type":"default","data":{"label":"Node 5"},"position":{"x":100,"y":200}}],"edges":[{"id":"e1-2","source":"1","target":"2"}]}}}}
