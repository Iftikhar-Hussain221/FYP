import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Target, 
  Award, 
  MapPin, 
  ShieldCheck, 
  Compass, 
  Heart, 
  Star,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Mail
} from 'lucide-react';

const About = () => {
  const team = [
    {
      name: 'Wajahat Ali',
      role: 'Chief Executive Officer',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1974&auto=format&fit=crop',
      bio: 'Visionary leader with a passion for redefining luxury travel and creating unforgettable experiences.',
      socials: { linkedin: '#', twitter: '#' }
    },
    {
      name: 'Karamat Ali',
      role: 'Social Media Head',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=1974&auto=format&fit=crop',
      bio: 'Digital storyteller capturing the essence of K2Zen through engaging social media narratives.',
      socials: { instagram: '#', facebook: '#' }
    },
    {
      name: 'Ehsan Ali',
      role: 'Marketing Director',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=2070&auto=format&fit=crop',
      bio: 'Strategic thinker focused on bringing the magic of luxury exploration to seekers around the world.',
      socials: { linkedin: '#', mail: 'mailto:ehsan@k2zen.com' }
    }
  ];

  const values = [
    { 
      title: 'Integrity', 
      description: 'We uphold the highest standards of honesty and transparency in all our journeys.',
      icon: ShieldCheck 
    },
    { 
      title: 'Adventure', 
      description: 'Pushing boundaries to discover the most breathtaking corners of the Earth.',
      icon: Compass 
    },
    { 
      title: 'Luxury', 
      description: 'Curating every detail to ensure comfort, elegance, and exclusivity.',
      icon: Award 
    },
    { 
      title: 'Sustainability', 
      description: 'Committed to preserving the beauty of nature for future generations.',
      icon: Heart 
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="pt-20 overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-[70vh] flex items-center justify-center bg-gray-900">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop" 
            alt="Mountain Range" 
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-gray-900/40 via-transparent to-gray-900"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block py-1.5 px-4 rounded-full bg-primary-600/20 border border-primary-500/30 text-primary-400 text-xs font-bold uppercase tracking-widest mb-6 backdrop-blur-sm">
              Established 2024
            </span>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 font-heading leading-tight">
              Crafting <span className="text-primary-500">Legendary</span> Stories
            </h1>
            <p className="text-xl text-gray-300 font-light leading-relaxed mb-8 max-w-2xl mx-auto font-body">
              K2Zen Adventure was born from a simple dream: to connect travelers with the soul of the Earth through high-end, immersive explorations.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div className="inline-flex items-center space-x-2 text-primary-600 font-bold uppercase tracking-widest text-sm">
                <Target size={20} />
                <span>Our Purpose</span>
              </div>
              <h2 className="text-4xl font-bold text-gray-900 font-heading leading-tight">
                Beyond Just Travel, <br />
                <span className="text-primary-600">A Transformation</span>
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed">
                Since our founding in 2024, K2Zen has been dedicated to curating experiences that go beyond the ordinary. We believe that true travel is about the moments that take your breath away and the stories you bring home.
              </p>
              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 flex-shrink-0">
                    <Compass size={24} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">The Vision</h4>
                    <p className="text-gray-500">To be the world's most trusted partner for luxury adventure travel, setting the standard for excellence and sustainability.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center text-primary-600 flex-shrink-0">
                    <Heart size={24} />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">The Mission</h4>
                    <p className="text-gray-500">Providing seamless, personalized, and high-impact travel experiences that honor heritage and protect natural wonders.</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative rounded-3xl overflow-hidden shadow-2xl group"
            >
              <img 
                src="https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?q=80&w=2070&auto=format&fit=crop" 
                alt="Adventure" 
                className="w-full h-[500px] object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary-900/40 to-transparent"></div>
              <div className="absolute bottom-10 left-10 right-10 p-8 glass rounded-2xl border border-white/20">
                <p className="text-white text-lg font-medium italic">"The world is a book, and those who do not travel read only one page."</p>
                <p className="text-primary-400 mt-4 font-bold">— Saint Augustine</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>


      {/* Team Section */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-20">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-primary-600 font-bold uppercase tracking-widest text-sm mb-4 inline-block"
          >
            Meet Our Leadership
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold text-gray-900 font-heading mb-6"
          >
            The Minds Behind <span className="text-primary-600">K2Zen</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-gray-500 max-w-2xl mx-auto text-lg leading-relaxed"
          >
            A dedicated group of experts committed to delivering the ultimate travel experience, blending local knowledge with global standards.
          </motion.p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="group"
              >
                <div className="relative mb-8 rounded-[40px] overflow-hidden aspect-[4/5] shadow-xl transition-all duration-500 group-hover:-translate-y-4">
                  <img 
                    src={member.image} 
                    alt={member.name} 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-105 group-hover:scale-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <div className="absolute bottom-8 left-0 right-0 p-6 flex justify-center space-x-4">
                      {Object.entries(member.socials).map(([platform, link]) => (
                        <a 
                          key={platform} 
                          href={link} 
                          className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white hover:bg-primary-600 hover:border-primary-600 transition-all"
                        >
                          {platform === 'linkedin' && <Linkedin size={18} />}
                          {platform === 'twitter' && <Twitter size={18} />}
                          {platform === 'instagram' && <Instagram size={18} />}
                          {platform === 'facebook' && <Facebook size={18} />}
                          {platform === 'mail' && <Mail size={18} />}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2 font-heading">{member.name}</h3>
                <p className="text-primary-600 font-bold text-sm uppercase tracking-widest mb-4">{member.role}</p>
                <p className="text-gray-500 leading-relaxed font-light">{member.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-gray-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-primary-600 opacity-5 -skew-x-12 translate-x-1/2"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold font-heading mb-6 italic">Core Values That Define Us</h2>
            <div className="w-24 h-1 bg-primary-600 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-800/50 backdrop-blur-lg p-10 rounded-[32px] border border-gray-700/50 hover:border-primary-500/50 transition-all duration-500 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary-600/10 flex items-center justify-center text-primary-500 mb-8 group-hover:bg-primary-600 group-hover:text-white transition-all duration-300">
                  <value.icon size={28} />
                </div>
                <h3 className="text-xl font-bold mb-4 font-heading">{value.title}</h3>
                <p className="text-gray-400 leading-relaxed font-light">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-10 border-t border-gray-100">
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-8 font-heading">Ready to Start Your Journey?</h2>
          <p className="text-gray-500 text-xl mb-12 max-w-2xl mx-auto font-light leading-relaxed">
            Join thousands of luxury travelers who have discovered the world differently. Let's create your next masterpiece.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <a href="/packages" className="luxury-button w-full sm:w-auto">Explore Destinations</a>
            <a href="/contact" className="px-10 py-4 rounded-full border border-gray-200 font-bold text-gray-900 hover:bg-gray-50 transition-all w-full sm:w-auto">Contact Concierge</a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
