const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// GET all books with search
router.get('/', async (req, res) => {
  try {
    const { search, genre, author } = req.query;
    let filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }

    if (genre) {
      filter.genre = { $regex: genre, $options: 'i' };
    }

    if (author) {
      filter.author = { $regex: author, $options: 'i' };
    }

    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST new book
router.post('/', async (req, res) => {
  try {
    const book = new Book(req.body);
    const savedBook = await book.save();
    res.status(201).json(savedBook);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update book
router.put('/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json(book);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE book
router.delete('/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET book statistics
router.get('/stats', async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    const outOfStockBooks = await Book.countDocuments({ stock: 0 });

    res.json({
      totalBooks,
      outOfStockBooks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;