# Run in an extracted copy of the distribution with the server stopped.
from Heritage import sh,HOME,sys
sys.path.insert(0,str(HOME/'tools'))
from sources import scan
sh()
scan(['sh'])
