var express = require('express');
var router = express.Router();
const User = require('../models/userModel');
const { validationResult } = require('express-validator');
const {validateEmail,validatePassword} = require('./customValidators')
const Product = require('../models/productsModel');

router.get('/', function(req, res) {

  res.render("hello-world", { errors: [] });

});

//route for handling form submission with validations

router.post('/createUser', [
  // Add custom validation that required/imported
    validateEmail,
    validatePassword
  ], function (req, res) {
    // Access the validation errors from the request object
    const errors = req.validationErrors || [];
 
    // Validate the request
    const validationResultErrors = validationResult(req);
    if (!validationResultErrors.isEmpty()) {
      // Merge the errors from validation result into the existing errors
      errors.push(...validationResultErrors.array());
    }
 
    if (errors.length > 0) {
      // There are validation errors, render the form with errors
      res.render('hello-world', { errors, email: req.body.email });
    } else {
      const { email, password } = req.body;


      // Create a new User object
      const newUser = new User({
      email,
      password,
      });
     
      // Save the User object to the database
      newUser.save()
      .then(() => {
      res.render('form-data',{message:"Data saved to db"});
      })
      .catch((error) => {
      console.error(error);
      
      });
    }
  });

  // for getting data from db
  router.get('/getUser', function (req,res) {
    User.find({},'email password -_id').sort({ email: 'asc' }).then(data => {console.log(data);})
})

//for about-us page
  router.get('/about-us', function (req,res) {
    res.render('about-us')
  })

  router.get('/page/:title', (req, res) => {
    const title = req.params.title;
   res.render('page',{str:title})
});


 router.get('/count/:num', (req, res) => {
  const count = req.params.num;
  res.render('count',{count:count})
});

router.get('/login', (req, res) => {
    res.redirect('/')
});

router.get('/', (req, res) => {
    res.send('Product Routes');
});

router.get('/create_product', (req, res) => {
    res.render('./product/create', { error: null });
});

router.post('/create_product', (req, res) => {
    const { name, description, price } = req.body;
     const product = new Product({
        name,
        description,
        price
    });

    const validationError = product.validateSync();

    if (validationError) {
        return res.render('./product/create', {
            error: validationError.errors
        });
    }

    product.save()
        .then(() => {
            res.redirect('/');
             })
        .catch(err => {
            console.log(err);
        });
});

router.get('/signup', (req, res)=>{
   res.render('signup',{message:null,error:null})
})
const bcrypt = require('bcrypt');
router.post('/signup', (req, res)=>{
  const { email, password, confirmPassword } = req.body;
  const user = new User({ email,password })
  const validationError = user.validateSync();
 
  // Check if the password and confirm password match
  if (password !== confirmPassword) {
    return res.render('signup',{message:'Password and Confirm Password do not match',error:null});
  }


   // Check all fields are not empty
  if (validationError){


    return res.render('signup',{message:null,error:validationError.errors});


  }
  // Check if the username is already taken
  User.findOne({ email })
    .then(existingUser => {
      if (existingUser) {
        return res.render('signup',{message:'Email already taken',error:null});
      }else{
          //hash the password using bcrypt
         return bcrypt.hash(password,10)
      }
    }).then(hashedPassword => {


     // Create a signup user in MongoDB
      const signupUser = new User({ email, password:hashedPassword });
     return signupUser.save();


    }).then(() => {
      // Redirect to a success page or login page
      res.redirect('/login');
    }).catch(error => {
      console.error(error);
   
    });


})
router.get('/', function(req, res) {
  const email = req.session.userEmail || null;
  res.render("hello-world", { email: email });
});
router.get('/login', (req, res) => {
    res.render('login',{ errors: [],message:null })
});
router.post('/login', [
  // Add custom validation that required/imported
    validateEmail,
    validatePassword
  ], function (req, res) {
    // Access the validation errors from the request object
    const errors = req.validationErrors || [];
 
    // Validate the request
    const validationResultErrors = validationResult(req);
    if (!validationResultErrors.isEmpty()) {
      // Merge the errors from validation result into the existing errors
      errors.push(...validationResultErrors.array());
    }
 
    if (errors.length > 0) {
      // There are validation errors, render the form with errors
      res.render('login', { errors, message:null });
    } else {
      const { email, password } = req.body;
      let foundUser; // Declare foundUser here
 
      User.findOne({ email })
      .then(user => {
        console.log(user);
        if (!user) {
          return res.render('login', { message: 'Incorrect Email Address.',errors: [] });
        }
        foundUser = user; // Assign user to foundUser
        return bcrypt.compare(password, user.password);
      })
      .then(isPasswordValid => {
        if (!isPasswordValid) {
          return res.render('login', { message: 'Incorrect password.',errors: [] });
        }
 
        // Set user's ID and email in the session
        req.session.userId = foundUser._id;
        req.session.userEmail = foundUser.email;
        res.render('hello-world',{email: foundUser.email});
      })
      .catch(error => {
        console.error(error);
        res.status(500).send('Internal Server Error');
      });
    }
  });
  //route for logout


router.get('/logout' ,(req,res)=>{
req.session.destroy((err) =>{
  if (err){
    console.log(err);
    res.send('Error')
  }else{
    res.redirect('/login')
  }
});
});

module.exports = router;