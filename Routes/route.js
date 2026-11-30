
const express=require('express')
const userController=require('../controllers/userController')
const authMiddleware=require('../middleware/authMiddleware')
const multerMiddleware=require('../middleware/multerMiddleware')
const bookController=require('../controllers/bookController')
const adminMiddleware = require('../middleware/adminMiddleware')
const router =new express.Router()


// resisterController
router.post('/register',userController.registerController)

//Login controller
router.post('/login',userController.loginController)

//google-login controller
router.post('/googlelogin',userController.googleLoginController)

//get books on home
router.get('/home-books',bookController.getHomeBooksController)

//authorized user- route specific midleware
//edit-user
router.put('/edit-user/:id',authMiddleware,multerMiddleware.single('profilePic'),userController.editUserController)

//add books
router.post('/books',authMiddleware,multerMiddleware.array('uploadImages',3),bookController.addBookController)

//all books
router.get('/all-books',authMiddleware,bookController.getBooksPageController)

//user-books
router.get('/user-books',authMiddleware,bookController.userUploadController)

//purchased-books
router.get('/bought-books',authMiddleware,bookController.userBoughtBooksController)

//remove books
router.delete('/books/:id',authMiddleware,bookController.removeUserBookController)

//buy book
router.put('/books/:id/buy',authMiddleware,bookController.bookPaymentController)

// get single book details
router.get('/book/:id', authMiddleware, bookController.getSingleBookController)

//books-ai
router.post('/books-ai',authMiddleware,bookController.generateBooksAIController)

// authorised admin - route specific middleware
// edit-admin
router.put('/profile/:id',adminMiddleware,multerMiddleware.single('profilePic'),userController.editUserController)

//all books
router.get('/books-list',adminMiddleware,bookController.getAllBooksController)

//all users
router.get('/users-list',adminMiddleware,userController.getAllUserController)

//updateBook-status
router.put('/status/:id',adminMiddleware,bookController.updateBookStatusController)


module.exports=router