const cache = require('../config/node-cache')
const tmdb = require('../config/tmdb')
const createMovie = require('../models/movie-model')

const searchMovie = async(req, res) => {
    const query = req.query.query
    if (!query) {
        res.status(500).json({
            message : 'query is required!'
        })
    }

    if(cache.has(query)) {
        console.log(`Data fetch from cache`);
        return res.status(200).json(cache.get(query))
    }
    
    try {
        const response = await tmdb.get('/search/movie', {
            params : {query}
        })

        const movieResult = response.data.results.map(createMovie)
        console.log(`Data fetch from tmdb server`);
        cache.set(query, movieResult)
        return res.status(200).json(movieResult)
        
    } catch (error) {
        console.log(error);
        
    }
}

const getPopularMovies = async (req, res) => {
    const cacheKey = 'popular_movies'

    if (cache.has(cacheKey)) {
        console.log('Popular movies from cache')
        return res.status(200).json(cache.get(cacheKey))
    }

    try {
        const response = await tmdb.get('/movie/popular')
        const popularMovies = response.data.results.map(createMovie)

        cache.set(cacheKey, popularMovies)
        console.log('Popular movies from TMDb')

        return res.status(200).json(popularMovies)
    } catch (error) {
        console.log(error)
        res.status(500).json({ message: 'Failed to fetch popular movies' })
    }
}

module.exports = {searchMovie, getPopularMovies}