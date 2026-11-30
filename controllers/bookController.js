const books = require('../model/bookModel')
const stripe = require('stripe')(process.env.STRIPE_SK);
const {GoogleGenerativeAI}=require('@google/generative-ai')

//addBookController
exports.addBookController = async (req, res) => {
    const { title, author, pages, imageURL, price, discountPrice, abstract, publisher, isbn, language, category } = req.body

    const uploadImages = (req.files || []).map(item => item.filename)
    const sellerEmail = req.payload

    try {
        const existingBook = await books.findOne({ title, sellerEmail })
        if (existingBook) {
            return res.status(409).json({ message: 'Book already exists' })
        }

        const newBook = await books.create({
            title,
            author,
            pages,
            imageURL,
            price,
            discountPrice,
            abstract,
            publisher,
            isbn,
            language,
            category,
            uploadImages,
            sellerEmail
        })

        return res.status(201).json(newBook)
    } catch (err) {
        console.error('Failed to add book:', err)
        return res.status(500).json({ message: 'Failed to add book' })
    }
}

//getHomeBooksController
exports.getHomeBooksController = async (req, res) => {

    console.log("Inside home books controller")

    const homeBooks = await books.find().sort({ _id: -1 }).limit(4)
    return res.status(200).json(homeBooks)
}

//getbookspagecontroller
exports.getBooksPageController = async (req, res) => {
    const loginUserMail = req.payload;
    const searchKey = req.query.search
    console.log("Inside getBooksPageController")
    const allbooks = await books.find({ sellerEmail: { $ne: loginUserMail }, title: { $regex: searchKey, $options: "i" } })
    res.status(200).json(allbooks)
}

//get userupload controller
exports.userUploadController = async (req, res) => {
    console.log("inside get userupload books controller")
    const loginUserMail = req.payload
    const uploadBooks = await books.find({ sellerEmail: loginUserMail })
    res.status(200).json(uploadBooks)
}

//getUserBought books controller
exports.userBoughtBooksController = async (req, res) => {
    console.log("inside userBought controller");
    const loginMail = req.payload
    const userPurchasedBooks = await books.find({ buyerMail: loginUserMail })
    res.status(200).json(userPurchasedBooks)
}

//removeUserBookController
exports.removeUserBookController = async (req, res) => {
    console.log("Inside remove User Book Controller")
    const loginUserMail = req.payload
    const { id } = req.params
    const removeBooks = await books.findByIdAndDelete({ _id: id })
    res.status(200).json(removeBooks)
}

// getSingleBookController

exports.getSingleBookController = async (req, res) => {
    const { id } = req.params
    try {
        const book = await books.findById(id)
        if (!book) {
            return res.status(404).json("Book not found")
        }
        res.status(200).json(book)
    } catch (err) {
        res.status(500).json("Failed to fetch book details")
    }
}


//getAllBooksController 
exports.getAllBooksController = async (req, res) => {
    console.log("Inside het all Books Controller")
    const allBooks = await books.find()
    res.status(200).json(allBooks)

}

//updateBookStatusController
exports.updateBookStatusController = async (req, res) => {
    console.log("inside update book status  controller ")
    const { id } = req.params
    const updateBooks = await books.findById({ _id: id })
    updateBooks.status == "approved"
    await updateBooks.save()
    res.status(200).json(updateBooks)
}

//bookPaymentController
exports.bookPaymentController = async (req, res) => {
    console.log(" inside book payment controller")
    const buyerMail = req.payload
    const { id } = req.params
    const bookdetails = await books.findById({ _id: id })
    bookdetails.status = 'sold'
    bookdetails.buyerEmail = buyerMail
    console.log(bookdetails)

    //   checkout session
    const line_items = [{
        price_data: {
            currency: 'usd',
            product_data: {
                 name: bookdetails.title,
              /*  description: `${bookdetails.author}, ${bookdetails.publisher}`,
                images: bookdetails.uploadImages,
                metadata: {
                    title: bookdetails.title, author: bookdetails.author, price: bookdetails.
                        discountPrice
                }*/
            },
            unit_amount: Math.round(bookdetails.discountPrice * 100)
        },
        quantity: 1
    }]

    const session = await stripe.checkout.sessions.create({
        success_url: 'http://localhost:5173/payment-success',
        cancel_url: 'http://localhost:5173/payment-error',
        line_items,
        mode: 'payment',
        allowed_payment_method_types: ['card']

    });
    console.log(session)
    session.url && await bookdetails.save()
    res.status(200).json({checkOut:session.url})

}

//get book details using gemini api
exports.generateBooksAIController=async(req,res)=>{
    console.log("inside generate BooksAI Controller");

    const genAI= new GoogleGenerativeAI(process.env.GEMINI_AI)

    const {title}=req.body

    const model= genAI.getGenerativeModel({
        model:"gemini-3.5-flash"
    })

    const result = await model.generateContent(`give me a short abstract of the book  ${title} , dont write "here is a short abstract of ... and also dont use " *" just write the abstract `)
    console.log(result.response);
    // res.status(200).json(result.response)
    const reply=result.response
    res.status(200).json({
        success:true,
        user:title,
        //reply
        content:reply.candidates[0].content.parts[0].text
    })
}



