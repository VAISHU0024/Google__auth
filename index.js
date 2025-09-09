//Load Environment variables from .env
require("dotenv").config();
//Import express web framed 
const express = require("express");
//Import passport (authentication)
const passport=require("passport");
//Import session from express session
const session =require("express-session");
var GoogleStrategy = require('passport-google-oauth20').Strategy;
//create an express application
const app=express();

app.use(session({
    secret:"secret",
    resave:false,
    saveUninitialized:true,
}))

//Initialize  passport
app.use(passport.initialize());

//tell passport to use the session
app.use(passport.session());


passport.use(new GoogleStrategy({
    clientID:process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:4000/auth/google/callback"
  },
  (accessToken, refreshToken, profile, done)=> {
   
      return done(null,profile);
    
  }
));

passport.serializeUser((user,done)=>done(null,user));//save user to the session
passport.deserializeUser((user,done)=>done(null,user));//read the user from session

app.get("/",(req,res)=>{
    res.send("<a href='/auth/google'>Login With Google</a>");
});

app.get('/auth/google',
    passport.authenticate('google',{scope:['profile','email']})
)

app.get('/auth/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login' }),
  function(req, res) {
    // Successful authentication, redirect home.
    res.redirect('/profile');
  });

  app.get("/profile",(req,res)=>{
    res.send(`Welcome ${req.user.displayName}`);
  });

  app.get("/logout",(req,res)=>{
    req.logout(()=>{
        res.redirect("/")
    })
  });


  //Server listen
  app.listen(4000,()=>{
    console.log('Server is listening');
  });
