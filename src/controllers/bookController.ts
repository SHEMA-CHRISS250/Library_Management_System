import { Request, Response, NextFunction } from 'express';
import { BookModel } from '../models/bookModel';
import { body } from 'express-validator';
import { validate } from '../middleware/validationMiddleware';
import logger from '../config/logger';

export class BookController {
  private bookModel: BookModel;

  constructor() {
    this.bookModel = new BookModel();
  }

  static validationRules = [
  body('title').notEmpty().withMessage('Title is required'),

  body('author').notEmpty().withMessage('Author is required'),

  body('isbn').notEmpty().withMessage('ISBN is required'),

  body('totalCopies')
    .isInt({ min: 1 })
    .withMessage('Total copies must be positive'),

  body('coverImage')
    .optional()
    .isURL()
    .withMessage('Cover image must be a valid URL'),

  body('description')
    .optional()
    .isLength({ min: 20 })
    .withMessage('Description must be at least 20 characters'),

  body('onlineUrl')
    .optional()
    .isURL()
    .withMessage('Online URL must be valid'),

  body('publicationDate')
    .optional()
    .isInt({ min: 1000, max: new Date().getFullYear() })
    .withMessage('Invalid year of publication'),

  body('genres')
    .optional()
    .isString()
    .withMessage('Genres must be a string'),

  body('pages')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Pages must be a positive integer'),

  body('language')
    .optional()
    .isString()
    .withMessage('Language must be a string')
];


 addBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const {
    title,
    author,
    isbn,
    totalCopies,
    coverImage,
    description,
    onlineUrl,
    publicationDate,
    genres,
    language,
    pages
  } = req.body;

  try {
    const book = await this.bookModel.createBook(
      title,
      author,
      isbn,
      totalCopies,
      coverImage,
      description,
      onlineUrl,
      publicationDate,
      genres,
      language,
      pages
    );

    logger.info(`Book added: ${title}`);
    res.status(201).json(book);
  } catch (err) {
    logger.error(`Failed to add book: ${err}`);
    next(new Error('Failed to add book'));
  }
};


  getAllBooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const books = await this.bookModel.prisma.book.findMany();
      res.json(books.map(book => ({ ...book, id: Number(book.id) })));
    } catch (err) {
      next(new Error('Failed to fetch books'));
    }
  };
  
 getBookById = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  try {
    const book = await this.bookModel.prisma.book.findUnique({
      where: { id } // UUID → string
    });

    if (!book) {
      res.status(404).json({ message: 'Book not found' });
      return;
    }

    res.json(book);
  } catch (err) {
    next(new Error('Failed to fetch book details'));
  }
}
};
